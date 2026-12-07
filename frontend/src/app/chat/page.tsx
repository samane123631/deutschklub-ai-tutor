
"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

type Message = {
  role: "user" | "assistant";
  content: string;
};

function ChatContent() {
  const searchParams = useSearchParams();

  const selectedLevel = searchParams.get("level");

  const initialLevel = ["A1", "A2", "B1", "B2", "C1"].includes(
    selectedLevel || ""
  )
    ? selectedLevel!
    : "A2";

  const [level, setLevel] = useState(initialLevel);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();

    if (!message.trim() || loading) return;

    const userMessage: Message = {
      role: "user",
      content: message.trim(),
    };

    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages,
          level,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || data.error || "Something went wrong");
      }

      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: data.answer,
        },
      ]);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Connection failed";

      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: `Error: ${errorMessage}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f8fc] px-4 py-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm font-semibold text-indigo-600">
          ← Back to Home
        </Link>

        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-lg">
          <h1 className="text-2xl font-bold">DeutschKLUB AI Chat</h1>

          <p className="mt-2 text-sm text-slate-500">
            Practice German with your personal AI tutor.
          </p>

          <div className="mt-6">
            <label className="text-sm font-semibold">
              German Level
            </label>

            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-indigo-500"
            >
              {["A1", "A2", "B1", "B2", "C1"].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-6 flex min-h-[350px] flex-col gap-4 rounded-2xl bg-slate-50 p-4">
            {messages.length === 0 && (
              <div className="m-auto text-center">
                <div className="text-4xl">🤖</div>

                <p className="mt-3 font-semibold">
                  Hallo! Wie kann ich dir helfen?
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Start a conversation in German.
                </p>
              </div>
            )}

            {messages.map((item, index) => (
              <div
                key={index}
                className={`max-w-[85%] rounded-2xl p-4 text-sm leading-7 ${
                  item.role === "user"
                    ? "ml-auto bg-indigo-600 text-white"
                    : "mr-auto bg-white text-slate-700 shadow-sm"
                }`}
              >
                {item.content}
              </div>
            ))}

            {loading && (
              <div className="mr-auto rounded-xl bg-white p-4 text-sm text-slate-500">
                AI is thinking...
              </div>
            )}
          </div>

          <form onSubmit={sendMessage} className="mt-5 flex gap-2">
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write something in German..."
              className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
            />

            <button
              type="submit"
              disabled={loading || !message.trim()}
              className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f7f8fc]" />}>
      <ChatContent />
    </Suspense>
  );
}
