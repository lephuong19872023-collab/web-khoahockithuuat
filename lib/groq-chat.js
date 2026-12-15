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
