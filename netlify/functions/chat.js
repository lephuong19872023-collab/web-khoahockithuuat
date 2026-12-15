"use strict";

const { processChatRequest } = require("../../lib/groq-chat");

exports.handler = async function handler(event) {
  let rawBody = event && event.body ? event.body : "";
  if (rawBody && event.isBase64Encoded) {
    rawBody = Buffer.from(rawBody, "base64").toString("utf8");
  }

  const result = await processChatRequest({
    method: event ? event.httpMethod : "GET",
    headers: (event && event.headers) || {},
    body: rawBody,
    env: process.env
  });

  return {
    statusCode: result.status,
    headers: result.headers,
    body: result.status === 204 ? "" : JSON.stringify(result.body)
  };
};
