(function(){
  "use strict";
  /*
   * Trợ lý AI sử dụng Serverless Function `/api/chat` (Vercel & Netlify).
   * - Khi chạy trên Vercel/Netlify, hệ thống gọi `/api/chat` trên cùng host trước.
   * - Nếu mở qua `file://` hoặc đặt trên host tĩnh (GitHub Pages, host trường...)
   *   không có `/api/chat` (trả 404/405 hoặc trang HTML), tự động chuyển sang FALLBACK_ENDPOINT.
   * - Có thể điền `REMOTE_ENDPOINT` để ép buộc dùng một URL `/api/chat` cố định.
   * KHÔNG BAO GIỜ dán API key bí mật (gsk_...) vào tệp này.
   */
  const REMOTE_ENDPOINT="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
";
  const FALLBACK_ENDPOINT="https://phuongoi-khoahockithuat.vercel.app/api/chat";
  const REQUEST_TIMEOUT_MS=12000;

  function resolveEndpoints(){
    const custom=REMOTE_ENDPOINT.trim();
    if(custom)return [custom];

    const fallback=FALLBACK_ENDPOINT.trim();
    const protocol=window.location&&window.location.protocol;
    if(protocol==="http:"||protocol==="https:"){
      const candidates=["/api/chat"];
      if(fallback){
        try{
          const fallbackOrigin=new URL(fallback).origin;
          if(fallbackOrigin!==window.location.origin){
            candidates.push(fallback);
          }
        }catch{
          candidates.push(fallback);
        }
      }
      return candidates;
    }

    return fallback?[fallback]:[];
  }

  async function postJson(endpoint,message,history){
    const controller=typeof AbortController==="function"?new AbortController():null;
    const timer=controller?window.setTimeout(()=>controller.abort(),REQUEST_TIMEOUT_MS):0;

    try{
      const response=await fetch(endpoint,{
        method:"POST",
        headers:{"Content-Type":"application/json","Accept":"application/json"},
        body:JSON.stringify({message,history}),
        signal:controller?controller.signal:undefined
      });

      const rawText=await response.text();
      let payload=null;
      let isJson=false;
      if(rawText){
        try{
          payload=JSON.parse(rawText);
          isJson=Boolean(payload&&typeof payload==="object");
        }catch{
          payload=null;
        }
      }

      return {response,payload,isJson};
    }catch(error){
      if(error&&error.name==="AbortError"){
        throw new Error("Kết nối tới trợ lý AI quá thời gian chờ. Bạn thử gửi lại nhé.");
      }
      throw error;
    }finally{
      if(timer)window.clearTimeout(timer);
    }
  }

  async function ask(message,history){
    const endpoints=resolveEndpoints();
    if(!endpoints.length){
      throw new Error("Chưa kết nối máy chủ AI (đang mở qua file:// mà chưa điền REMOTE_ENDPOINT).");
    }

    for(let index=0;index<endpoints.length;index+=1){
      const endpoint=endpoints[index];
      const hasFallback=index<endpoints.length-1;
      const {response,payload,isJson}=await postJson(endpoint,message,history);

      if(hasFallback&&(response.status===404||response.status===405||!isJson)){
        continue;
      }

      if(!response.ok){
        const serverErr=payload&&typeof payload.error==="string"?payload.error.trim():"";
        throw new Error(serverErr||`Máy chủ AI trả về lỗi HTTP ${response.status}.`);
      }

      const reply=payload&&typeof payload.reply==="string"?payload.reply.trim():"";
      if(!reply){
        throw new Error("Máy chủ AI chưa trả về câu trả lời hợp lệ.");
      }
      return reply;
    }

    throw new Error("Máy chủ AI chưa trả về câu trả lời hợp lệ.");
  }

  window.ChatbotApi={
    isConfigured:()=>resolveEndpoints().length>0,
    getEndpoint:()=>resolveEndpoints()[0]||"",
    ask
  };
})();
