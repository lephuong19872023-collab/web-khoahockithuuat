"use strict";

const { processChatRequest } = require("../lib/groq-chat");

const MAX_BODY_BYTES = 65536;

function readStreamBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    req.on("data", chunk => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        const err = new Error("Dữ liệu gửi lên vượt quá giới hạn cho phép.");
        err.code = "PAYLOAD_TOO_LARGE";
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

module.exports = async function handler(req, res) {
  let body = req.body;
  if (body === undefined && String(req.method || "").toUpperCase() === "POST") {
    try {
      body = await readStreamBody(req);
    } catch (error) {
      const status = error && error.code === "PAYLOAD_TOO_LARGE" ? 413 : 400;
      res.statusCode = status;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.end(JSON.stringify({ error: error.message || "Không đọc được dữ liệu yêu cầu." }));
      return;
    }
  }

  const result = await processChatRequest({
    method: req.method,
    headers: req.headers,
    body,
    env: process.env
  });

  res.statusCode = result.status;
  for (const [key, value] of Object.entries(result.headers)) {
    res.setHeader(key, value);
  }
  res.end(result.status === 204 ? "" : JSON.stringify(result.body));
};
