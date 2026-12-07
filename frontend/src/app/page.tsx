
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

const levels = ["A1", "A2", "B1", "B2", "C1"];

export default function Home() {
  const [level, setLevel] = useState("A2");

  const features = [
    {
      title: "Sentence Correction",
      description:
        "Correct your German sentences and understand your mistakes.",
      icon: "✍️",
      href: `/check-sentence?level=${level}`,
      action: "Correct sentence →",
    },
    {
      title: "Grammar Assistant",
      description:
        "Learn German grammar with clear explanations and examples.",
      icon: "📚",
      href: `/ask-grammar?level=${level}`,
      action: "Ask grammar →",
    },
    {
      title: "Practice Exercises",
      description:
        "Practice German with exercises tailored to your level.",
      icon: "🎯",
      href: `/practice-exercises?level=${level}`,
      action: "Start practicing →",
    },
    {
      title: "AI Conversation",
      description:
        "Improve your German through interactive conversations.",
      icon: "💬",
      href: `/chat?level=${level}`,
      action: "Start chatting →",
    },
    {
      title: "Word Comparison",
      description:
        "Understand the differences between similar German words.",
      icon: "🔍",
      href: `/compare-words?level=${level}`,
      action: "Compare words →",
    },
    {
      title: "Level Assessment",
      description:
        "Discover your current German language level.",
      icon: "📊",
      href: "/assess-level",
      action: "Check your level →",
    },
  ];

  return (
    <main className="min-h-screen bg-[#f7f8fc] text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/logo.jpg"
              alt="DeutschKLUB Logo"
              width={40}
              height={40}
              priority
              className="h-10 w-10 rounded-xl object-contain"
            />
            <span className="text-xl font-bold tracking-tight">
              DeutschKLUB
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <Link href="#features" className="hover:text-indigo-600">
              Features
            </Link>
            <Link href="#about" className="hover:text-indigo-600">
              About
            </Link>
          </nav>

          <Link
            href={`/chat?level=${level}`}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            AI Language Tutor
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:grid-cols-2 md:py-24">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700">
            ✨ AI Powered Learning
          </div>

          <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Learn German
            <span className="block text-indigo-600">
              Smarter with AI.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
            Your personal German AI tutor. Improve your German skills
            with personalized corrections, grammar explanations,
            interactive exercises and AI conversations.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href={`/chat?level=${level}`}
              className="rounded-xl bg-indigo-600 px-7 py-4 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700"
            >
              Start AI Chat →
            </Link>

            <span className="text-sm font-medium text-slate-500">
              A1 – C1 Learning Levels
            </span>
          </div>

          <div className="mt-12 grid max-w-lg grid-cols-3 gap-5">
            <div>
              <p className="text-3xl font-extrabold text-indigo-600">6</p>
              <p className="mt-1 text-sm text-slate-500">
                AI Learning Tools
              </p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-indigo-600">5</p>
              <p className="mt-1 text-sm text-slate-500">
                Language Levels
              </p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-indigo-600">
                24/7
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Learning Support
              </p>
            </div>
          </div>
        </div>

        {/* Learning Assistant */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">
                Learning Assistant
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your German practice space
              </p>
            </div>
            <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
              ● Ready to learn
            </span>
          </div>

          <div className="rounded-2xl bg-indigo-50 p-5">
            <div className="mb-3 text-3xl">🤖</div>
            <h3 className="font-bold text-slate-900">
              Hallo! 👋
            </h3>
            <p className="mt-2 text-sm leading-7 text-slate-600">
              Ready to improve your German? Choose your level
              and start learning with me!
            </p>
          </div>

          <div className="mt-7">
            <label className="mb-3 block text-sm font-semibold text-slate-700">
              Choose your German level
            </label>

            <div className="grid grid-cols-5 gap-2">
              {levels.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setLevel(item)}
                  className={`rounded-xl border py-3 text-sm font-bold transition ${
                    level === item
                      ? "border-indigo-600 bg-indigo-600 text-white shadow-md"
                      : "border-slate-200 bg-white text-slate-600 hover:border-indigo-400"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <p className="mt-4 text-sm text-slate-500">
              Your selected level:{" "}
              <strong className="text-indigo-600">{level}</strong>
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Your learning activities will be adapted to this level.
            </p>
          </div>

          <Link
            href={`/chat?level=${level}`}
            className="mt-6 block rounded-xl bg-indigo-600 px-5 py-4 text-center font-semibold text-white transition hover:bg-indigo-700"
          >
            Start Practicing →
          </Link>

          <p className="mt-4 text-center text-xs text-slate-400">
            Powered by DeutschKLUB AI Tutor
          </p>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-white px-5 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-indigo-600">
              Learn. Practice. Improve.
            </p>

            <h2 className="text-3xl font-extrabold sm:text-4xl">
              Everything you need to learn German
            </h2>

            <p className="mt-4 leading-7 text-slate-500">
              Six intelligent tools to support your German learning journey.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Link
                key={feature.title}
                href={feature.href}
                className="group rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-xl"
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="text-3xl">{feature.icon}</span>
                  <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                    Ready
                  </span>
                </div>

                <h3 className="text-xl font-bold transition group-hover:text-indigo-600">
                  {feature.title}
                </h3>

                <p className="mt-3 min-h-14 text-sm leading-7 text-slate-500">
                  {feature.description}
                </p>

                <p className="mt-6 font-semibold text-indigo-600">
                  {feature.action}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="px-5 py-16">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-2xl font-extrabold">
            Learn German with confidence.
          </h2>
          <p className="mt-4 leading-8 text-slate-600">
            DeutschKLUB AI Tutor helps you learn, practice and improve
            your German with AI-powered tools designed for your language level.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white px-5 py-7">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-sm text-slate-500 sm:flex-row">
          <Link href="/" className="font-bold text-slate-800">
            DeutschKLUB AI Tutor
          </Link>
          <p>© 2026 DeutschKLUB AI Tutor</p>
          <p>Learn. Practice. Improve.</p>
        </div>
      </footer>
    </main>
  );
}
