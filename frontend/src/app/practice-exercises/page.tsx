
"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

type Exercise = {
  topic: string;
  level: string;
  question: string;
  instruction: string;
  expected_answer: string;
  explanation: string;
};

const topics = [
  "Perfekt",
  "Präsens",
  "Präteritum",
  "Modalverben",
  "Trennbare Verben",
  "Akkusativ",
  "Dativ",
  "Wechselpräpositionen",
  "Artikel",
  "Adjektivdeklination",
  "Personalpronomen",
  "Possessivartikel",
  "Satzbau",
  "Konjunktionen",
  "Nebensätze",
  "Wortschatz",
  "Alltag und Gespräche",
  "Eigene Thema",
];

function PracticeExercisesContent() {
  const searchParams = useSearchParams();
  const selectedLevel = searchParams.get("level");

  const initialLevel = ["A1", "A2", "B1", "B2", "C1"].includes(
    selectedLevel || ""
  )
    ? selectedLevel!
    : "A2";

  const [level, setLevel] = useState(initialLevel);
  const [topic, setTopic] = useState("Perfekt");
  const [customTopic, setCustomTopic] = useState("");
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [showAnswer, setShowAnswer] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");

  async function generateExercise() {
    const selectedTopic =
      topic === "Eigene Thema" ? customTopic.trim() : topic;

    if (!selectedTopic) {
      setError("لطفاً موضوع تمرین را وارد کن.");
      return;
    }

    setLoading(true);
    setError("");
    setExercise(null);
    setUserAnswer("");
    setFeedback("");
    setShowAnswer(false);

    try {
      const response = await fetch("/api/generate-exercise", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic: selectedTopic,
          level,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || data.error || "خطا در ساخت تمرین");
      }

      setExercise(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ساخت تمرین با مشکل مواجه شد."
      );
    } finally {
      setLoading(false);
    }
  }

  async function checkAnswer() {
    if (!exercise) return;

    if (!userAnswer.trim()) {
      setError("ابتدا پاسخ خودت را بنویس.");
      return;
    }

    setChecking(true);
    setError("");
    setFeedback("");

    const prompt = `
تو یک معلم حرفه‌ای زبان آلمانی هستی و باید پاسخ زبان‌آموز را بررسی کنی.

سطح زبان‌آموز: ${level}

موضوع تمرین: ${exercise.topic}

سؤال:
${exercise.question}

دستور تمرین:
${exercise.instruction}

پاسخ مورد انتظار:
${exercise.expected_answer}

پاسخ زبان‌آموز:
${userAnswer}

وظایف تو:
1. پاسخ زبان‌آموز را با پاسخ مورد انتظار مقایسه کن.
2. اگر پاسخ از نظر گرامری صحیح باشد، حتی اگر با پاسخ نمونه متفاوت باشد، آن را قبول کن.
3. مشخص کن پاسخ کاملاً صحیح، تا حدی صحیح یا اشتباه است.
4. اگر اشتباهی وجود دارد، شکل صحیح جمله را بنویس.
5. دلیل اشتباه را با زبان ساده توضیح بده.
6. اگر پاسخ درست است، دلیل درستی آن را توضیح بده.
7. در صورت نیاز یک مثال مشابه آلمانی ارائه کن.

قوانین بسیار مهم:
- تمام توضیحات، ارزیابی و بازخورد باید فقط به زبان فارسی باشند.
- تحت هیچ شرایطی از انگلیسی برای توضیحات استفاده نکن.
- جمله‌ها و مثال‌های زبان آلمانی باید به آلمانی نوشته شوند.
- پاسخ صحیح را به زبان آلمانی نمایش بده.
- با توجه به سطح ${level} توضیح بده.
- با زبان‌آموز محترمانه و تشویق‌کننده صحبت کن.
- فقط بازخورد مربوط به همین تمرین را ارائه بده.
`;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [
            {
              role: "user",
              content: prompt,
            },
          ],
          level,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || data.error || "خطا در بررسی پاسخ");
      }

      if (!data.answer) {
        throw new Error("پاسخی از هوش مصنوعی دریافت نشد.");
      }

      setFeedback(data.answer);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "بررسی پاسخ با مشکل مواجه شد."
      );
    } finally {
      setChecking(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-white">
      <div className="mx-auto max-w-4xl">

        <header className="mb-8 flex items-center justify-between">
          <Link
            href="/"
            className="text-sm text-blue-400 transition hover:text-blue-300"
          >
            ← Back to Home
          </Link>

          <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-sm text-blue-300">
            DeutschKLUB AI Tutor
          </span>
        </header>

        <section className="mb-8 text-center">
          <div className="mb-3 text-4xl">✍️</div>

          <h1 className="mb-3 text-3xl font-bold">
            Practice Exercises
          </h1>

          <p className="text-slate-400">
            تمرین کن، پاسخ بده و با کمک هوش مصنوعی یاد بگیر.
          </p>
        </section>

        <section className="mb-6 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-5 text-xl font-semibold">
            تنظیمات تمرین
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                سطح زبان آلمانی
              </label>

              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500"
              >
                {["A1", "A2", "B1", "B2", "C1"].map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                موضوع تمرین
              </label>

              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500"
              >
                {topics.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {topic === "Eigene Thema" && (
            <div className="mt-5">
              <label className="mb-2 block text-sm text-slate-300">
                موضوع دلخواه خودت
              </label>

              <input
                type="text"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="مثلاً: Konjunktiv II"
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500"
              />
            </div>
          )}

          <button
            onClick={generateExercise}
            disabled={loading}
            className="mt-6 w-full rounded-xl bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "در حال ساخت تمرین..." : "Generate Exercise"}
          </button>
        </section>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {exercise && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold">
                Your Exercise
              </h2>

              <span className="rounded-full bg-blue-500/10 px-4 py-2 text-sm text-blue-300">
                {exercise.level || level}
              </span>
            </div>

            <div className="mb-5 rounded-xl border border-slate-700 bg-slate-800/70 p-5">
              <p className="mb-3 text-sm text-blue-300">
                موضوع: {exercise.topic}
              </p>

              <p className="mb-3 text-lg font-semibold leading-8">
                {exercise.question}
              </p>

              <p className="text-sm leading-7 text-slate-400">
                {exercise.instruction}
              </p>
            </div>

            <div className="mb-5">
              <label className="mb-3 block font-medium">
                پاسخ خودت را اینجا بنویس:
              </label>

              <textarea
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                rows={4}
                placeholder="Schreibe deine Antwort hier..."
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-4 text-white outline-none focus:border-blue-500"
              />
            </div>

            <button
              onClick={checkAnswer}
              disabled={checking}
              className="w-full rounded-xl bg-emerald-600 px-6 py-3 font-semibold transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {checking ? "در حال بررسی پاسخ..." : "Check My Answer"}
            </button>

            {feedback && (
              <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5">
                <h3 className="mb-4 text-lg font-bold text-emerald-300">
                  بازخورد معلم هوشمند
                </h3>

                <div className="whitespace-pre-wrap text-sm leading-8 text-slate-200">
                  {feedback}
                </div>
              </div>
            )}

            <div className="mt-5">
              <button
                onClick={() => setShowAnswer(!showAnswer)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-5 py-3 text-sm transition hover:bg-slate-700"
              >
                {showAnswer
                  ? "Hide Expected Answer"
                  : "Show Expected Answer"}
              </button>

              {showAnswer && (
                <div className="mt-4 rounded-xl border border-blue-500/30 bg-blue-500/10 p-5">
                  <h3 className="mb-3 font-semibold text-blue-300">
                    پاسخ مورد انتظار
                  </h3>

                  <p className="mb-3 leading-7 text-white">
                    {exercise.expected_answer}
                  </p>

                  <p className="text-sm leading-7 text-slate-300">
                    {exercise.explanation}
                  </p>
                </div>
              )}
            </div>

            <button
              onClick={generateExercise}
              disabled={loading}
              className="mt-5 w-full rounded-xl border border-blue-500/50 px-5 py-3 text-blue-300 transition hover:bg-blue-500/10 disabled:opacity-50"
            >
              {loading ? "در حال ساخت..." : "Generate Another Exercise"}
            </button>

          </section>
        )}

        <footer className="mt-10 text-center text-xs text-slate-500">
          DeutschKLUB AI Tutor · Learn German step by step
        </footer>

      </div>
    </main>
  );
}

export default function PracticeExercisesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950" />}>
      <PracticeExercisesContent />
    </Suspense>
  );
}
