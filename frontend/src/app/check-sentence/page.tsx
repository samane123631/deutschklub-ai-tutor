
"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

type Mistake = {
  original: string;
  correction: string;
  explanation: string;
};

type Example = {
  german: string;
  translation: string;
};

type CorrectionResult = {
  original_sentence: string;
  corrected_sentence: string;
  is_correct: boolean;
  mistakes: Mistake[];
  explanation: string;
  examples: Example[];
};

function CheckSentenceContent() {
  const searchParams = useSearchParams();
  const selectedLevel = searchParams.get("level");

  const initialLevel = ["A1", "A2", "B1", "B2", "C1"].includes(
    selectedLevel || ""
  )
    ? selectedLevel!
    : "A2";

  const [sentence, setSentence] = useState("");
  const [level, setLevel] = useState(initialLevel);
  const [result, setResult] = useState<CorrectionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function checkSentence(e: React.FormEvent) {
    e.preventDefault();

    if (!sentence.trim() || loading) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/check-sentence", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sentence: sentence.trim(),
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
        err instanceof Error ? err.message : "Could not connect to the server"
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
          <div className="text-4xl">✍️</div>

          <h1 className="mt-3 text-2xl font-bold text-slate-900">
            Sentence Correction
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Write a German sentence and let your AI tutor correct it and
            explain your mistakes.
          </p>

          <form onSubmit={checkSentence} className="mt-7 space-y-5">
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
                Your German Sentence
              </label>

              <textarea
                value={sentence}
                onChange={(e) => setSentence(e.target.value)}
                placeholder="Example: Ich habe gestern ins Kino gehen."
                rows={5}
                className="w-full resize-y rounded-xl border border-slate-200 p-4 outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !sentence.trim()}
              className="w-full rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Checking..." : "Check My Sentence"}
            </button>
          </form>

          {error && (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {result && (
            <div className="mt-8 space-y-5 border-t border-slate-200 pt-6">
              <h2 className="text-xl font-bold text-slate-900">
                Correction Result
              </h2>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Original Sentence
                </p>
                <p className="mt-2 text-slate-700">
                  {result.original_sentence || sentence}
                </p>
              </div>

              <div className="rounded-xl border border-green-200 bg-green-50 p-4">
                <p className="text-xs font-semibold uppercase text-green-700">
                  Corrected Sentence
                </p>
                <p className="mt-2 font-semibold text-green-900">
                  {result.corrected_sentence}
                </p>
              </div>

              <div>
                <h3 className="font-bold text-slate-900">Explanation</h3>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                  {result.explanation}
                </p>
              </div>

              {result.mistakes?.length > 0 && (
                <div>
                  <h3 className="font-bold text-slate-900">Mistakes</h3>

                  <div className="mt-3 space-y-3">
                    {result.mistakes.map((mistake, index) => (
                      <div
                        key={index}
                        className="rounded-xl border border-slate-200 p-4"
                      >
                        <p className="text-sm text-red-600">
                          {mistake.original}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-green-700">
                          {mistake.correction}
                        </p>
                        <p className="mt-2 text-sm leading-6 text-slate-600">
                          {mistake.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.examples?.length > 0 && (
                <div>
                  <h3 className="font-bold text-slate-900">More Examples</h3>

                  <div className="mt-3 space-y-3">
                    {result.examples.map((example, index) => (
                      <div
                        key={index}
                        className="rounded-xl bg-indigo-50 p-4"
                      >
                        <p className="font-semibold text-indigo-900">
                          {example.german}
                        </p>
                        <p className="mt-1 text-sm text-slate-600">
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

export default function CheckSentencePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f7f8fc]" />}>
      <CheckSentenceContent />
    </Suspense>
  );
}
