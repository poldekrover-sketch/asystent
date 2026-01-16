"use client";

import { useEffect, useRef, useState } from "react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function ChatWindow() {
  const [collapsed, setCollapsed] = useState(false);
  const [showEmbed, setShowEmbed] = useState(false);

  const [systemPrompt, setSystemPrompt] = useState(
    "Jesteś asystentem firmy X. Odpowiadaj profesjonalnie i krótko."
  );

  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Dzień dobry! W czym mogę pomóc?" },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage() {
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      role: "user",
      content: input,
    };

    setMessages((p) => [...p, userMessage]);
    setInput("");
    setLoading(true);

    const assistantIndex = messages.length + 1;
    setMessages((p) => [...p, { role: "assistant", content: "" }]);

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemPrompt,
        message: userMessage.content,
      }),
    });

    if (!res.body) {
      setLoading(false);
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      setMessages((prev) => {
        const copy = [...prev];
        copy[assistantIndex] = {
          role: "assistant",
          content: buffer,
        };
        return copy;
      });
    }

    setLoading(false);
  }

  const embedCode = `<iframe
  src="https://twojadomena.pl/embed/demo-agent"
  width="400"
  height="600"
  style="border:none;border-radius:12px;"
></iframe>`;

  return (
    <>
      <div className="min-h-screen flex items-center justify-center p-6 bg-gray-100">
        <div className="w-full max-w-6xl h-[80vh] rounded-2xl shadow-xl border flex overflow-hidden bg-white">
          {/* SIDEBAR */}
          <div
            className={`transition-all duration-300 border-r flex flex-col ${
              collapsed ? "w-12" : "w-64"
            }`}
          >
            <div className="p-3 flex items-center justify-between border-b text-sm">
              {!collapsed && <span>🤖 Agent</span>}
              <button onClick={() => setCollapsed(!collapsed)}>
                {collapsed ? "»" : "«"}
              </button>
            </div>

            {!collapsed && (
              <div className="flex-1 p-3">
                <textarea
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  className="w-full h-full resize-none rounded-lg border p-3 text-xs bg-gray-50"
                />
              </div>
            )}
          </div>

          {/* CHAT */}
          <div className="flex-1 flex flex-col">
            {/* HEADER */}
            <div className="h-12 px-4 flex items-center justify-between border-b text-sm">
              <span className="font-semibold">Asystent</span>
            </div>

            {/* MESSAGES */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((m, i) => {
                const isEmpty = m.content.trim() === "";
                return (
                  <div
                    key={i}
                    className={`max-w-[70%] px-4 py-3 rounded-2xl text-sm transition-opacity ${
                      m.role === "user" ? "ml-auto" : ""
                    } ${
                      isEmpty
                        ? "opacity-0"
                        : "bg-white border border-gray-200 opacity-100"
                    }`}
                  >
                    {m.content}
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {/* INPUT */}
            <div className="p-3 border-t flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Napisz wiadomość…"
                className="flex-1 rounded-full px-4 py-2 text-sm border"
              />
              <button
                onClick={sendMessage}
                disabled={loading}
                className="px-4 rounded-full bg-black text-white disabled:opacity-50"
              >
                →
              </button>
            </div>

            {/* GENERATE WIDGET */}
            <div className="p-3 border-t text-center">
              <button
                onClick={() => setShowEmbed(true)}
                className="text-sm underline opacity-70 hover:opacity-100"
              >
                Generuj kod do osadzenia
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL */}
      {showEmbed && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-xl rounded-xl p-6 space-y-4">
            <h3 className="font-semibold text-lg">
              Kod do osadzenia
            </h3>

            <p className="text-sm text-gray-500">
              Skopiuj i wklej na swoją stronę:
            </p>

            <textarea
              readOnly
              className="w-full h-32 text-sm border rounded-lg p-3 font-mono bg-gray-50"
              value={embedCode}
            />

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowEmbed(false)}
                className="px-4 py-2 text-sm border rounded"
              >
                Zamknij
              </button>
              <button
                onClick={() =>
                  navigator.clipboard.writeText(embedCode)
                }
                className="px-4 py-2 text-sm bg-black text-white rounded"
              >
                Kopiuj
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
