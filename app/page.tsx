"use client";

import { useState, useRef, useEffect, KeyboardEvent } from "react";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
}

export default function Page() {
  const [rolePrompt, setRolePrompt] = useState<string>("Jesteś asystentem firmy X");
  const [userMessage, setUserMessage] = useState<string>("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!userMessage.trim()) return;

    const userMsg: Message = {
      id: Date.now(),
      role: "user",
      content: userMessage,
    };

    setMessages((prev) => [...prev, userMsg]);
    setUserMessage("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rolePrompt, userPrompt: userMsg.content }),
      });

      const data: { result?: string; error?: string } = await res.json();
      const assistantContent = data.result ?? data.error ?? "Błąd w odpowiedzi";

      const assistantMsg: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content: assistantContent,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const errorMsg: Message = {
        id: Date.now() + 2,
        role: "assistant",
        content: "Błąd w odpowiedzi",
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        minHeight: "100vh",
        padding: "20px",
        backgroundColor: "#f0f2f5",
      }}
    >
      <div
        style={{
          display: "flex",
          gap: "20px",
          width: "100%",
          maxWidth: "900px",
        }}
      >
        {/* LEWY PANEL – KOMENDY */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            backgroundColor: "#fff",
            padding: "20px",
            borderRadius: "12px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            height: "fit-content",
          }}
        >
          <h2 style={{ marginBottom: "10px" }}>Komendy / Prompt</h2>
          <textarea
            rows={10}
            value={rolePrompt}
            onChange={(e) => setRolePrompt(e.target.value)}
            placeholder="Wpisz komendy, np. 'Jesteś asystentem firmy X'"
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: "6px",
              border: "1px solid #ccc",
              resize: "vertical",
            }}
          />
        </div>

        {/* PRAWY PANEL – CHAT */}
        <div
          style={{
            flex: 2,
            display: "flex",
            flexDirection: "column",
            backgroundColor: "#fff",
            padding: "20px",
            borderRadius: "12px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            maxHeight: "80vh",
            overflowY: "auto",
          }}
        >
          <h2 style={{ marginBottom: "10px" }}>Chat</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {messages.map((msg) => (
              <div
                key={msg.id}
                style={{
                  alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
                  backgroundColor: msg.role === "user" ? "#0070f3" : "#e5e5ea",
                  color: msg.role === "user" ? "#fff" : "#000",
                  padding: "10px 15px",
                  borderRadius: "20px",
                  maxWidth: "70%",
                  wordBreak: "break-word",
                }}
              >
                {msg.content}
              </div>
            ))}
            <div ref={messagesEndRef}></div>
          </div>

          {/* INPUT WIADOMOŚCI */}
          <textarea
            rows={3}
            value={userMessage}
            onChange={(e) => setUserMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Wpisz wiadomość i naciśnij Enter (Shift+Enter = nowa linia)"
            style={{
              marginTop: "10px",
              width: "100%",
              padding: "10px",
              borderRadius: "6px",
              border: "1px solid #ccc",
              resize: "vertical",
            }}
            disabled={loading}
          />
        </div>
      </div>
    </div>
  );
}
