
"use client";

import { useState } from "react";
import Link from "next/link";

type AssessmentResult = {
  estimated_level: string;
  explanation: string;
  strengths: string[];
  improvement_areas: string[];
  next_step: string;
};

export default function AssessLevelPage() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (text.trim().length < 20) {
      setError("Please write at least 20 characters in German.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/assess-level", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : data.error || "Assessment failed. Please try again."
        );
      }

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not connect to the server."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-6">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="mb-8 inline-block text-sm text-cyan-400 hover:text-cyan-300"
        >
          ← Back to Home
        </Link>

        <div className="mb-8">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-cyan-400">
            DeutschKLUB AI Tutor
          </p>
          <h1 className="mb-3 text-3xl font-bold sm:text-4xl">
            German Level Assessment
          </h1>
          <p className="leading-7 text-slate-400">
            Write a short text in German. Our AI tutor will estimate your
            German level and identify your strengths and areas to improve.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-7"
        >
          <label
            htmlFor="german-text"
            className="mb-3 block font-semibold"
          >
            Write about yourself in German
          </label>

          <textarea
            id="german-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Hallo! Ich heiße ... Ich wohne in ... Ich lerne Deutsch, weil ..."
            rows={8}
            className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950 p-4 text-white outline-none transition focus:border-cyan-500"
          />

          <p className="mt-2 text-xs text-slate-500">
            Write at least 20 characters. Longer texts help produce a better
            assessment.
          </p>

          {error && (
            <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || text.trim().length < 20}
            className="mt-5 w-full rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Analyzing your German..." : "Assess My Level"}
          </button>
        </form>

        {result && (
          <section className="mt-8 space-y-5">
            <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/10 p-6 text-center">
              <p className="mb-2 text-sm text-cyan-300">
                Your Estimated German Level
              </p>
              <p className="text-5xl font-bold text-white">
                {result.estimated_level}
              </p>
              <p className="mt-4 leading-7 text-slate-300">
                {result.explanation}
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                <h2 className="mb-4 font-bold text-green-400">
                  Your Strengths
                </h2>
                <ul className="list-inside list-disc space-y-2 text-sm leading-6 text-slate-300">
                  {result.strengths.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                <h2 className="mb-4 font-bold text-amber-400">
                  Areas to Improve
                </h2>
                <ul className="list-inside list-disc space-y-2 text-sm leading-6 text-slate-300">
                  {result.improvement_areas.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <h2 className="mb-3 font-bold text-cyan-400">
                Recommended Next Step
              </h2>
              <p className="leading-7 text-slate-300">{result.next_step}</p>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
