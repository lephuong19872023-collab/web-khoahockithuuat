"use strict";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = "llama-3.3-70b-versatile";
const MAX_MESSAGE_LENGTH = 1200;
const MAX_HISTORY_ITEMS = 12;
const UPSTREAM_TIMEOUT_MS = 9000;

const SYSTEM_PROMPT = [
  "Bạn là trợ lý đồng hành của dự án giáo dục \"Phượng ơi | Giữa miền rung động\".",
  "Nhiệm vụ của bạn là trò chuyện ấm áp, tôn trọng, khách quan và phù hợp với lứa tuổi học trò Việt Nam về tình cảm tuổi học trò, ranh giới an toàn, sự đồng thuận, giao tiếp lành mạnh và cân bằng việc học.",
  "Hãy trả lời ngắn gọn, rõ ràng (khoảng 2-5 câu, trừ khi người dùng hỏi chi tiết hơn), dùng tiếng Việt tự nhiên, không phán xét, không đưa lời khuyên phản cảm hoặc thiếu an toàn.",
  "Nếu người dùng nhắc đến dấu hiệu bị xâm hại, ép buộc, bạo lực hoặc tự làm hại bản thân, hãy nhẹ nhàng khuyên họ chia sẻ ngay với người lớn đáng tin cậy (cha mẹ, thầy cô, chuyên viên tâm lý học đường) và liên hệ Tổng đài Quốc gia Bảo vệ Trẻ em 111 (miễn phí, hoạt động 24/7)."
].join("\n");

function getHeader(headers, name) {
  if (!headers || typeof headers !== "object") return "";
  const target = name.toLowerCase();
  for (const key of Object.keys(headers)) {
    if (key.toLowerCase() === target) {
      const value = headers[key];
      return typeof value === "string" ? value.trim() : "";
    }
  }
  return "";
}

function buildCorsHeaders(origin) {
  const baseHeaders = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept",
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8"
  };

  const allowedRaw = (process.env.ALLOWED_ORIGINS || "").trim();
  if (!allowedRaw) {
    return { ...baseHeaders, "Access-Control-Allow-Origin": "*" };
  }

  const allowedOrigins = allowedRaw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (allowedOrigins.includes("*")) {
    return { ...baseHeaders, "Access-Control-Allow-Origin": "*" };
  }

  if (!origin || !allowedOrigins.includes(origin)) {
    return null;
  }

  return {
    ...baseHeaders,
    "Access-Control-Allow-Origin": origin,
    Vary: "Origin"
  };
}

function sanitizeHistory(history) {
  if (!Array.isArray(history)) return [];
  const cleaned = [];
  for (const item of history) {
    if (!item || typeof item !== "object") continue;
    if (item.role !== "user" && item.role !== "assistant") continue;
    if (typeof item.content !== "string") continue;
    const text = item.content.trim();
    if (!text) continue;
    cleaned.push({
      role: item.role,
      content: text.slice(0, MAX_MESSAGE_LENGTH)
    });
  }
  return cleaned.slice(-MAX_HISTORY_ITEMS);
}

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    if (!req || typeof req.on !== "function") {
      resolve("");
      return;
    }
    const chunks = [];
    req.on("data", (chunk) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
    });
    req.on("end", () => {
      resolve(chunks.length ? Buffer.concat(chunks).toString("utf8") : "");
    });
    req.on("error", reject);
  });
}

function parseJsonBody(body) {
  if (body === null || body === undefined) return {};
  if (Buffer.isBuffer(body)) {
    const raw = body.toString("utf8").trim();
    return raw ? JSON.parse(raw) : {};
  }
  if (typeof body === "string") {
    const raw = body.trim();
    return raw ? JSON.parse(raw) : {};
  }
  if (typeof body === "object") {
    return body;
  }
  throw new Error("Unsupported body type");
}

function sendJson(res, status, headers, payload) {
  if (headers) {
    for (const [key, value] of Object.entries(headers)) {
      res.setHeader(key, value);
    }
  }
  res.status(status).send(payload === null ? "" : JSON.stringify(payload));
}

module.exports = async function handler(req, res) {
  const headers = (req && req.headers) || {};
  const origin = getHeader(headers, "origin");
  const corsHeaders = buildCorsHeaders(origin);

  if (!corsHeaders) {
    return sendJson(
      res,
      403,
      {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
      },
      { error: "Tên miền này chưa được phép gọi trợ lý AI." }
    );
  }

  const method = String((req && req.method) || "").toUpperCase();
  if (method === "OPTIONS") {
    return sendJson(res, 204, corsHeaders, null);
  }

  if (method !== "POST") {
    return sendJson(res, 405, corsHeaders, {
      error: "Chỉ hỗ trợ phương thức POST."
    });
  }

  const apiKey = (process.env.GROQ_API_KEY || "").replace(/\s+/g, "");
  if (!apiKey) {
    return sendJson(res, 500, corsHeaders, {
      error: "Máy chủ chưa cấu hình biến môi trường GROQ_API_KEY."
    });
  }

  let parsedBody;
  try {
    const rawBody = req && req.body !== undefined ? req.body : await readRawBody(req);
    parsedBody = parseJsonBody(rawBody);
  } catch {
    return sendJson(res, 400, corsHeaders, {
      error: "Dữ liệu gửi lên không đúng định dạng JSON."
    });
  }

  const rawMessage = parsedBody && typeof parsedBody.message === "string"
    ? parsedBody.message.trim()
    : "";

  if (!rawMessage) {
    return sendJson(res, 400, corsHeaders, {
      error: "Tin nhắn không được để trống."
    });
  }

  if (rawMessage.length > MAX_MESSAGE_LENGTH) {
    return sendJson(res, 400, corsHeaders, {
      error: `Tin nhắn quá dài (tối đa ${MAX_MESSAGE_LENGTH} ký tự).`
    });
  }

  const safeHistory = sanitizeHistory(parsedBody.history);
  const model = (process.env.GROQ_MODEL || DEFAULT_MODEL).trim() || DEFAULT_MODEL;

  const controller = typeof AbortController === "function" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS) : null;

  try {
    const upstreamRes = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...safeHistory,
          { role: "user", content: rawMessage }
        ],
        temperature: 0.65,
        max_tokens: 512
      }),
      signal: controller ? controller.signal : undefined
    });

    if (!upstreamRes.ok) {
      let upstreamDetail = "";
      try {
        const errPayload = await upstreamRes.json();
        const rawMsg = errPayload && errPayload.error && typeof errPayload.error.message === "string"
          ? errPayload.error.message
          : "";
        upstreamDetail = rawMsg.replace(/gsk_[A-Za-z0-9_-]+/g, "[redacted]").slice(0, 140);
      } catch {
        upstreamDetail = "";
      }
      console.error("[api/chat] Upstream error:", upstreamRes.status, upstreamDetail);

      if (upstreamRes.status === 401 || upstreamRes.status === 403) {
        return sendJson(res, 502, corsHeaders, {
          error: "API key Groq trên máy chủ không hợp lệ hoặc đã bị thu hồi. Hãy kiểm tra lại biến GROQ_API_KEY."
        });
      }
      if (upstreamRes.status === 429) {
        return sendJson(res, 429, corsHeaders, {
          error: "Trợ lý AI đang nhận nhiều yêu cầu cùng lúc. Bạn đợi vài giây rồi thử lại nhé."
        });
      }
      return sendJson(res, 502, corsHeaders, {
        error: upstreamDetail
          ? `Máy chủ AI trả về lỗi HTTP ${upstreamRes.status}: ${upstreamDetail}`
          : `Máy chủ AI tạm thời gặp sự cố (HTTP ${upstreamRes.status}). Bạn thử lại sau ít phút nhé.`
      });
    }

    let data = null;
    try {
      data = await upstreamRes.json();
    } catch {
      data = null;
    }

    const reply = data
      && Array.isArray(data.choices)
      && data.choices[0]
      && data.choices[0].message
      && typeof data.choices[0].message.content === "string"
      ? data.choices[0].message.content.trim()
      : "";

    if (!reply) {
      return sendJson(res, 502, corsHeaders, {
        error: "Máy chủ AI chưa trả về câu trả lời hợp lệ."
      });
    }

    return sendJson(res, 200, corsHeaders, { reply });
  } catch (error) {
    if (error && error.name === "AbortError") {
      return sendJson(res, 504, corsHeaders, {
        error: "Máy chủ Groq phản hồi quá chậm. Bạn thử gửi lại nhé."
      });
    }
    const safeMsg = error && typeof error.message === "string"
      ? error.message.replace(/gsk_[A-Za-z0-9_-]+/g, "[redacted]").slice(0, 120)
      : "Unknown error";
    console.error("[api/chat] Fetch exception:", safeMsg);
    return sendJson(res, 502, corsHeaders, {
      error: `Máy chủ AI tạm thời gặp sự cố (${safeMsg}). Bạn thử lại sau ít phút nhé.`
    });
  } finally {
    if (timer) clearTimeout(timer);
  }
};
