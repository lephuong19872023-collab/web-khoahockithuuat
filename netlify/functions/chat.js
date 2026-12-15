"use strict";

const { processChatRequest } = require("../../lib/groq-chat.js");

exports.handler = async function handler(event) {
  let body = event && event.body !== undefined ? event.body : "";
  if (event && event.isBase64Encoded && typeof body === "string") {
    body = Buffer.from(body, "base64").toString("utf8");
  }

  const result = await processChatRequest({
    method: event ? event.httpMethod : "",
    headers: (event && event.headers) || {},
    body
  });

  return {
    statusCode: result.status,
    headers: result.headers,
    body: result.body
  };
};
