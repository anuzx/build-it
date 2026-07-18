import { BACKEND_URL } from "../config/constants";

export const sendMessageStream = async (
  data: string,
  onChunk: (text: string) => void,
) => {
  const response = await fetch(`${BACKEND_URL}/api/conversation`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: data }),
  });

  if (!response.body) throw new Error("No response body");

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split("\n\n");
    buffer = lines.pop() ?? ""; // keep incomplete chunk for next read

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;

      const payload = JSON.parse(line.slice(6));

      if (payload.error) throw new Error(payload.error);
      if (payload.done) return;
      if (payload.chunk) onChunk(payload.chunk);
    }
  }
};
