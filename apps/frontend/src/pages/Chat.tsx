import { useRef, useState } from "react";
import { sendMessageStream } from "../api/message";

type ChatMessage = { role: "user" | "assistant"; text: string };

export const Chat = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);

  async function send() {
    if (!inputRef.current) return;
    const text = inputRef.current.value.trim();
    if (!text) return;

    // add user message
    setChat((prev) => [...prev, { role: "user", text }]);
    inputRef.current.value = "";

    // add empty assistant message we'll fill in as chunks stream
    setChat((prev) => [...prev, { role: "assistant", text: "" }]);

    setLoading(true);
    try {
      await sendMessageStream(text, (chunk) => {
        setChat((prev) => {
          const updated = [...prev];
          const last = updated[updated.length - 1];
          updated[updated.length - 1] = { ...last, text: last.text + chunk };
          return updated;
        });
      });
    } catch (err) {
      console.error(err);
      setChat((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          ...updated[updated.length - 1],
          text: "Something went wrong.",
        };
        return updated;
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        onKeyDown={(e) => e.key === "Enter" && send()}
        disabled={loading}
      />
      <button onClick={send} disabled={loading}>
        {loading ? "..." : "Send"}
      </button>
      <br />
      {chat.map((c, i) => (
        <h3 key={i}>
          <strong>{c.role === "user" ? "You: " : "AI: "}</strong>
          {c.text}
        </h3>
      ))}
    </>
  );
};
