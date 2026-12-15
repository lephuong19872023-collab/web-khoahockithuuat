"use strict";

const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = "llama-3.3-70b-versatile";
const MAX_MESSAGE_CHARS = 1200;
const MAX_HISTORY_TURNS = 12;
const UPSTREAM_TIMEOUT_MS = 8500;

const SYSTEM_PROMPT = [
  "Bạn là trợ lý đồng hành của dự án giáo dục “Phượng ơi | Giữa miền rung động”, trò chuyện bằng tiếng Việt ấm áp, tôn trọng và phù hợp với học sinh THCS & THPT.",
  "Phạm vi hỗ trợ: nhận diện cảm xúc rung động đầu đời, ranh giới an toàn, sự đồng thuận, giữ cân bằng học tập – tình bạn – tình cảm và cách giao tiếp tôn trọng nhau.",
  "Nguyên tắc bắt buộc:",
  "- Trả lời ngắn gọn, rõ ràng, gần gũi, không phán xét và không khuyến khích phụ thuộc cảm xúc, kiểm soát hay hy sinh mù quáng.",
  "- Tuyệt đối từ chối nội dung 18+, kích động tự hại, bạo lực, ép buộc hoặc thao túng tâm lý người khác.",
  "- Nếu người dùng chia sẻ dấu hiệu bị đe dọa, bạo hành, xâm hại, tống tiền hoặc hoảng loạn, hãy khuyên tìm ngay người lớn đáng tin cậy (cha mẹ, thầy cô) và gọi Tổng đài quốc gia bảo vệ trẻ em 111 (miễn phí 24/7 tại Việt Nam).",
  "- Không tự nhận là bác sĩ hay chuyên gia trị liệu tâm lý."
].join("\n");

function normalizeHeaders(headers) {
  const out = {};
  if (!headers || typeof headers !== "object") return out;
  for (const [key, val] of Object.entries(headers)) {
    if (typeof val === "string") out[key.toLowerCase()] = val;
    else if (Array.isArray(val) && val.length) out[key.toLowerCase()] = String(val[0]);
  }
  return out;
}

function buildCorsHeaders(headers, env) {
  const rawAllowed = String((env && env.ALLOWED_ORIGINS) || "").trim();
  const base = {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept",
    "Cache-Control": "no-store"
  };

  if (!rawAllowed) {
    return {
      allowed: true,
      headers: { ...base, "Access-Control-Allow-Origin": "*" }
    };
  }

  const allowList = rawAllowed
    .split(",")
    .map(item => item.trim().toLowerCase())
    .filter(Boolean);
  const reqOriginRaw = headers.origin ? headers.origin.trim() : "";
  const reqOrigin = reqOriginRaw.toLowerCase();

  if (reqOrigin && !allowList.includes(reqOrigin)) {
    return {
      allowed: false,
      headers: { ...base, Vary: "Origin" }
    };
  }

  return {
    allowed: true,
    headers: {
      ...base,
      "Access-Control-Allow-Origin": reqOriginRaw || allowList[0] || "*",
      Vary: "Origin"
    }
  };
}

function parseJsonBody(rawBody) {
  if (rawBody === undefined || rawBody === null || rawBody === "") {
    return { ok: false, error: "Thiếu dữ liệu JSON gửi lên máy chủ." };
  }
  if (typeof rawBody === "string") {
    try {
      const parsed = JSON.parse(rawBody);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? { ok: true, value: parsed }
        : { ok: false, error: "Dữ liệu gửi lên phải là một đối tượng JSON." };
    } catch {
      return { ok: false, error: "Nội dung JSON gửi lên không hợp lệ." };
    }
  }
  if (typeof rawBody === "object" && !Array.isArray(rawBody)) {
    return { ok: true, value: rawBody };
  }
  return { ok: false, error: "Định dạng dữ liệu yêu cầu không hợp lệ." };
}

function sanitizeHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) return [];
  const cleaned = [];
  for (const turn of rawHistory) {
    if (!turn || typeof turn !== "object") continue;
    const role = turn.role;
    if (role !== "user" && role !== "assistant") continue;
    if (typeof turn.content !== "string") continue;
    const text = turn.content.trim();
    if (!text) continue;
    cleaned.push({ role, content: text.slice(0, MAX_MESSAGE_CHARS) });
  }
  return cleaned.slice(-MAX_HISTORY_TURNS);
}

async function processChatRequest({
  method,
  headers = {},
  body,
  env = process.env,
  fetchImpl = globalThis.fetch
}) {
  const normMethod = String(method || "GET").toUpperCase();
  const normHeaders = normalizeHeaders(headers);
  const cors = buildCorsHeaders(normHeaders, env);

  if (!cors.allowed) {
    return {
      status: 403,
      headers: cors.headers,
      body: { error: "Tên miền này chưa được cấp phép gọi trợ lý AI." }
    };
  }

  if (normMethod === "OPTIONS") {
    return { status: 204, headers: cors.headers, body: null };
  }

  if (normMethod !== "POST") {
    return {
      status: 405,
      headers: cors.headers,
      body: { error: "Chỉ hỗ trợ phương thức POST." }
    };
  }

  const apiKey = String((env && env.GROQ_API_KEY) || "").trim();
  if (!apiKey) {
    return {
      status: 500,
      headers: cors.headers,
      body: { error: "Máy chủ chưa cấu hình biến môi trường GROQ_API_KEY." }
    };
  }

  const parsed = parseJsonBody(body);
  if (!parsed.ok) {
    return {
      status: 400,
      headers: cors.headers,
      body: { error: parsed.error }
    };
  }

  const rawMessage = parsed.value.message;
  if (typeof rawMessage !== "string" || !rawMessage.trim()) {
    return {
      status: 400,
      headers: cors.headers,
      body: { error: "Bạn hãy nhập nội dung tin nhắn trước khi gửi." }
    };
  }

  const message = rawMessage.trim();
  if (message.length > MAX_MESSAGE_CHARS) {
    return {
      status: 400,
      headers: cors.headers,
      body: { error: `Tin nhắn tối đa ${MAX_MESSAGE_CHARS.toLocaleString("vi-VN")} ký tự.` }
    };
  }

  if (typeof fetchImpl !== "function") {
    return {
      status: 500,
      headers: cors.headers,
      body: { error: "Môi trường Node hiện tại không hỗ trợ fetch (cần Node 18 trở lên)." }
    };
  }

  const history = sanitizeHistory(parsed.value.history);
  const model = String((env && env.GROQ_MODEL) || DEFAULT_MODEL).trim() || DEFAULT_MODEL;
  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    ...history,
    { role: "user", content: message }
  ];

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const upstream = await fetchImpl(GROQ_CHAT_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.6,
        max_tokens: 600
      }),
      signal: controller.signal
    });

    if (upstream.status === 429) {
      return {
        status: 429,
        headers: cors.headers,
        body: { error: "Trợ lý đang có nhiều lượt hỏi cùng lúc (giới hạn Groq). Bạn đợi khoảng 30 giây rồi thử lại nhé." }
      };
    }

    if (upstream.status === 401 || upstream.status === 403) {
      return {
        status: 502,
        headers: cors.headers,
        body: { error: "Khóa GROQ_API_KEY trên máy chủ không hợp lệ hoặc đã bị thu hồi." }
      };
    }

    if (!upstream.ok) {
      return {
        status: 502,
        headers: cors.headers,
        body: { error: `Máy chủ Groq AI đang bận (HTTP ${upstream.status}). Bạn thử lại sau nhé.` }
      };
    }

    let payload;
    try {
      payload = await upstream.json();
    } catch {
      return {
        status: 502,
        headers: cors.headers,
        body: { error: "Máy chủ AI trả về dữ liệu không hợp lệ." }
      };
    }

    const reply = payload && payload.choices && payload.choices[0] && payload.choices[0].message && typeof payload.choices[0].message.content === "string"
      ? payload.choices[0].message.content.trim()
      : "";

    if (!reply) {
      return {
        status: 502,
        headers: cors.headers,
        body: { error: "Trợ lý AI chưa trả về câu trả lời hợp lệ. Bạn thử hỏi lại nhé." }
      };
    }

    return {
      status: 200,
      headers: cors.headers,
      body: { reply }
    };
  } catch (error) {
    if (error && error.name === "AbortError") {
      return {
        status: 504,
        headers: cors.headers,
        body: { error: "Trợ lý AI phản hồi chậm quá thời gian cho phép. Bạn thử gửi lại nhé." }
      };
    }
    return {
      status: 502,
      headers: cors.headers,
      body: { error: "Không kết nối được tới máy chủ Groq AI lúc này. Bạn thử lại sau ít phút nhé." }
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

module.exports = {
  processChatRequest,
  SYSTEM_PROMPT,
  DEFAULT_MODEL,
  GROQ_CHAT_URL
};
