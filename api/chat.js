"use strict";

const { processChatRequest } = require("../lib/groq-chat.js");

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

module.exports = async function handler(req, res) {
  const body = req && req.body !== undefined ? req.body : await readRawBody(req);
  const result = await processChatRequest({
    method: req ? req.method : "",
    headers: (req && req.headers) || {},
    body
  });

  if (result.headers) {
    for (const [key, value] of Object.entries(result.headers)) {
      res.setHeader(key, value);
    }
  }

  res.status(result.status).send(result.body);
};
