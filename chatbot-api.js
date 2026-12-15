(function(){
  "use strict";
  /*
   * Trợ lý AI sử dụng Serverless Function `/api/chat` (Vercel & Netlify).
   * - Khi deploy thẳng lên Vercel hoặc Netlify (có biến môi trường GROQ_API_KEY),
   *   để trống REMOTE_ENDPOINT — web sẽ tự gọi `/api/chat` trên cùng host.
   * - Khi chuyển phần giao diện tĩnh sang host khác (GitHub Pages, host trường...)
   *   hoặc mở file:// trực tiếp có mạng, chỉ cần điền URL `/api/chat` đã deploy vào đây:
   *   ví dụ "https://ten-web-cua-ban.vercel.app/api/chat"
   * KHÔNG BAO GIỜ dán API key bí mật (gsk_...) vào tệp này.
   */
  const REMOTE_ENDPOINT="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
";
  const REQUEST_TIMEOUT_MS=12000;

  function resolveEndpoint(){
    const custom=REMOTE_ENDPOINT.trim();
    if(custom)return custom;
    const protocol=window.location&&window.location.protocol;
    if(protocol==="http:"||protocol==="https:")return "/api/chat";
    return "";
  }

  async function ask(message,history){
    const endpoint=resolveEndpoint();
    if(!endpoint)throw new Error("Chưa kết nối máy chủ AI (đang mở qua file:// mà chưa điền REMOTE_ENDPOINT).");

    const controller=typeof AbortController==="function"?new AbortController():null;
    const timer=controller?window.setTimeout(()=>controller.abort(),REQUEST_TIMEOUT_MS):0;

    try{
      const response=await fetch(endpoint,{
        method:"POST",
        headers:{"Content-Type":"application/json","Accept":"application/json"},
        body:JSON.stringify({message,history}),
        signal:controller?controller.signal:undefined
      });

      let payload=null;
      try{payload=await response.json()}catch{payload=null}

      if(!response.ok){
        const serverErr=payload&&typeof payload.error==="string"?payload.error.trim():"";
        throw new Error(serverErr||`Máy chủ AI trả về lỗi HTTP ${response.status}.`);
      }

      const reply=payload&&typeof payload.reply==="string"?payload.reply.trim():"";
      if(!reply)throw new Error("Máy chủ AI chưa trả về câu trả lời hợp lệ.");
      return reply;
    }catch(error){
      if(error&&error.name==="AbortError"){
        throw new Error("Kết nối tới trợ lý AI quá thời gian chờ. Bạn thử gửi lại nhé.");
      }
      throw error;
    }finally{
      if(timer)window.clearTimeout(timer);
    }
  }

  window.ChatbotApi={
    isConfigured:()=>Boolean(resolveEndpoint()),
    getEndpoint:resolveEndpoint,
    ask
  };
})();
