
"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

type Comparison = {
  word1: string;
  word2: string;
  level: string;
  explanation: string;
  differences: string[];
  examples: {
    german: string;
    translation: string;
  }[];
};

const levels = ["A1", "A2", "B1", "B2", "C1"];

function CompareWordsContent() {
  const searchParams = useSearchParams();
  const selectedLevel = searchParams.get("level");

  const initialLevel = levels.includes(selectedLevel || "")
    ? selectedLevel!
    : "A2";

  const [level, setLevel] = useState(initialLevel);
  const [word1, setWord1] = useState("");
  const [word2, setWord2] = useState("");
  const [comparison, setComparison] = useState<Comparison | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function compareWords(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!word1.trim() || !word2.trim()) {
      setError("Please enter both German words.");
      return;
    }

    if (word1.trim().toLowerCase() === word2.trim().toLowerCase()) {
      setError("Please enter two different words.");
      return;
    }

    setLoading(true);
    setError("");
    setComparison(null);

    try {
      const response = await fetch("/api/compare-words", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          word1: word1.trim(),
          word2: word2.trim(),
          level,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || data.error || "Could not compare words."
        );
      }

      setComparison(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-white">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="mb-8 inline-flex text-sm text-cyan-400 transition hover:text-cyan-300"
        >
          ← Back to Home
        </Link>

        <header className="mb-8">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">
            DeutschKLUB AI Tutor
          </p>

          <h1 className="text-3xl font-bold sm:text-4xl">
            Word Comparison
          </h1>

          <p className="mt-3 leading-7 text-slate-400">
            Compare two German words, understand their differences and learn
            how to use them correctly in everyday conversations.
          </p>
        </header>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
          <form onSubmit={compareWords} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                German Level
              </label>

              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-500"
              >
                {levels.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                First Word
              </label>

              <input
                value={word1}
                onChange={(e) => setWord1(e.target.value)}
                placeholder="e.g. lernen"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Second Word
              </label>

              <input
                value={word2}
                onChange={(e) => setWord2(e.target.value)}
                placeholder="e.g. studieren"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-cyan-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Comparing words..." : "Compare Words"}
            </button>
          </form>

          {error && (
            <p className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
              {error}
            </p>
          )}
        </section>

        {comparison && (
          <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold">Comparison Result</h2>

              <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-sm font-semibold text-cyan-400">
                {comparison.level}
              </span>
            </div>

            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-950 p-5">
                <p className="mb-2 text-sm text-slate-400">First Word</p>
                <p className="text-xl font-bold text-cyan-400">
                  {comparison.word1}
                </p>
              </div>

              <div className="rounded-xl bg-slate-950 p-5">
                <p className="mb-2 text-sm text-slate-400">Second Word</p>
                <p className="text-xl font-bold text-cyan-400">
                  {comparison.word2}
                </p>
              </div>
            </div>

            <div className="mb-6 rounded-xl bg-slate-950 p-5">
              <h3 className="mb-3 font-semibold text-cyan-400">
                Explanation
              </h3>

              <p className="whitespace-pre-wrap leading-8 text-slate-300">
                {comparison.explanation}
              </p>
            </div>

            {comparison.differences?.length > 0 && (
              <div className="mb-6">
                <h3 className="mb-4 font-semibold text-amber-400">
                  Main Differences
                </h3>

                <div className="space-y-3">
                  {comparison.differences.map((difference, index) => (
                    <div
                      key={index}
                      className="rounded-xl border border-slate-800 bg-slate-950 p-4"
                    >
                      <p className="leading-7 text-slate-300">
                        {difference}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {comparison.examples?.length > 0 && (
              <div>
                <h3 className="mb-4 font-semibold text-emerald-400">
                  Examples
                </h3>

                <div className="space-y-4">
                  {comparison.examples.map((example, index) => (
                    <div
                      key={index}
                      className="rounded-xl border border-slate-800 bg-slate-950 p-5"
                    >
                      <p className="leading-7 text-white">
                        {example.german}
                      </p>

                      <p className="mt-2 text-sm leading-6 text-slate-400">
                        {example.translation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}

export default function CompareWordsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950" />}>
      <CompareWordsContent />
    </Suspense>
  );
}
