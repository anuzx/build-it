import type { Request, Response } from "express";
import { client } from "../config/llm";

export const sendMessage = async (req: Request, res: Response) => {
  const { message } = req.body;

  //imp headers for sse
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  try {
    const stream = await client.chat.completions.create({
      model: "openrouter/free",
      messages: [{ role: "user", content: message }],
      stream: true,
    });

    // for await...of — works on async iterables, each value arrives over time
    for await (const part of stream) {
      const chunk = part.choices[0]?.delta?.content ?? "";
      if (chunk) {
        res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
      }
    }

    // res.write() lets you send the response in pieces, over time, while keeping the connection open
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    console.error(err);
    res.write(`data: ${JSON.stringify({ error: "stream failed" })}\n\n`);
    res.end();
  }
};

