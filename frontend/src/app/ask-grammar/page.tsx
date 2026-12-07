
"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

type Example = {
  german: string;
  translation: string;
};

type GrammarResult = {
  answer: string;
  level: string;
  key_points: string[];
  examples: Example[];
};

function GrammarAssistantContent() {
  const searchParams = useSearchParams();
  const selectedLevel = searchParams.get("level");

  const initialLevel = ["A1", "A2", "B1", "B2", "C1"].includes(
    selectedLevel || ""
  )
    ? selectedLevel!
    : "A2";

  const [question, setQuestion] = useState("");
  const [level, setLevel] = useState(initialLevel);
  const [result, setResult] = useState<GrammarResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function askGrammar(e: React.FormEvent) {
    e.preventDefault();

    if (!question.trim() || loading) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/ask-grammar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: question.trim(),
          level,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || data.error || "Something went wrong");
      }

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not connect to the server"
      );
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

        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-lg sm:p-8">
          <div className="text-4xl">📚</div>

          <h1 className="mt-3 text-2xl font-bold text-slate-900">
            Grammar Assistant
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Ask anything about German grammar. Your AI tutor will explain it
            according to your language level.
          </p>

          <form onSubmit={askGrammar} className="mt-7 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                German Level
              </label>

              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white p-3 outline-none focus:border-indigo-500"
              >
                {["A1", "A2", "B1", "B2", "C1"].map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Your Grammar Question
              </label>

              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Example: What is the difference between Akkusativ and Dativ?"
                rows={4}
                className="w-full resize-y rounded-xl border border-slate-200 p-4 outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="w-full rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Getting Explanation..." : "Ask Grammar Assistant"}
            </button>
          </form>

          {error && (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {result && (
            <div className="mt-8 space-y-6 border-t border-slate-200 pt-6">
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-slate-900">
                    Grammar Explanation
                  </h2>

                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                    {result.level || level}
                  </span>
                </div>

                <p className="mt-4 whitespace-pre-wrap text-sm leading-8 text-slate-700">
                  {result.answer}
                </p>
              </div>

              {result.key_points?.length > 0 && (
                <div className="rounded-2xl bg-indigo-50 p-5">
                  <h3 className="font-bold text-indigo-900">
                    Key Points
                  </h3>

                  <ul className="mt-3 list-inside list-disc space-y-2 text-sm leading-7 text-indigo-900">
                    {result.key_points.map((point, index) => (
                      <li key={index}>{point}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.examples?.length > 0 && (
                <div>
                  <h3 className="font-bold text-slate-900">
                    Examples
                  </h3>

                  <div className="mt-3 space-y-3">
                    {result.examples.map((example, index) => (
                      <div
                        key={index}
                        className="rounded-xl border border-slate-200 p-4"
                      >
                        <p className="font-semibold text-slate-900">
                          {example.german}
                        </p>

                        <p className="mt-2 text-sm text-slate-500">
                          {example.translation}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default function GrammarAssistantPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f7f8fc]" />}>
      <GrammarAssistantContent />
    </Suspense>
  );
}
