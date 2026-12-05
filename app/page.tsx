
"use client";

import { useState } from "react";

type Match = {
  message: string;
  offset: number;
  length: number;
  replacements: { value: string }[];
  rule?: {
    category?: {
      name?: string;
    };
  };
};

export default function Home() {
  const [text, setText] = useState("");
  const [result, setResult] = useState("");
  const [matches, setMatches] = useState<Match[]>([]);
  const [mistakeCount, setMistakeCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const wordCount = text.trim()
    ? text.trim().split(/\s+/).length
    : 0;

  async function correctText() {
    if (!text.trim()) {
      setError("Please enter some text before correcting.");
      return;
    }

    setLoading(true);
    setError("");
    setResult("");
    setMatches([]);
    setMistakeCount(0);
    setCopied(false);

    try {
      const response = await fetch("/api/correct", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
      });

      const responseText = await response.text();

      if (!responseText) {
        throw new Error(
          "The server returned an empty response. Check your terminal."
        );
      }

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        console.error("Invalid API response:", responseText);
        throw new Error("The server returned an invalid response.");
      }

      if (!response.ok) {
        throw new Error(data.error || "Correction failed.");
      }

      setResult(data.correctedText || "");
      setMatches(data.matches || []);
      setMistakeCount(data.totalMistakes ?? 0);
    } catch (err) {
      console.error("Frontend error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function copyText() {
    if (!result) return;

    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy. Please select and copy the text.");
    }
  }

  function clearText() {
    setText("");
    setResult("");
    setMatches([]);
    setMistakeCount(0);
    setError("");
    setCopied(false);
  }

  return (
    <main className="min-h-screen bg-[#f7f8fc] text-slate-900">
      {/* Navigation */}
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-xl font-bold text-white">
              G
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                GrammarFix <span className="text-violet-600">AI</span>
              </h1>
              <p className="text-xs text-slate-500">
                Intelligent Writing Assistant
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-7 text-sm font-medium text-slate-600 sm:flex">
            <a href="#editor" className="hover:text-violet-600">
              Grammar Checker
            </a>
            <a href="#features" className="hover:text-violet-600">
              Features
            </a>
            <span className="rounded-full bg-violet-50 px-4 py-2 text-violet-700">
              Free Tool
            </span>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-5xl px-6 pb-10 pt-16 text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-violet-100 px-4 py-2 text-sm font-semibold text-violet-700">
          ✦ Smart Writing Technology
        </div>

        <h2 className="text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
          Write better.
          <br />
          <span className="text-violet-600">
            Communicate smarter.
          </span>
        </h2>

        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-500">
          Improve your writing with intelligent grammar,
          spelling and punctuation correction. Make every
          sentence clear, confident and professional.
        </p>
      </section>

      {/* Main Editor */}
      <section id="editor" className="mx-auto max-w-6xl px-5 pb-16">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
            <div>
              <h3 className="text-lg font-bold">Writing Workspace</h3>
              <p className="mt-1 text-sm text-slate-500">
                Enter your text and let GrammarFix improve it.
              </p>
            </div>

            <span className="hidden rounded-full bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 sm:inline-block">
              ● Ready to check
            </span>
          </div>

          <div className="grid md:grid-cols-2">
            {/* Original Text */}
            <div className="p-6 md:border-r md:border-slate-100">
              <div className="mb-4 flex items-center justify-between">
                <h4 className="font-semibold">Original Text</h4>
                <button
                  onClick={clearText}
                  className="text-sm text-slate-400 hover:text-red-500"
                >
                  Clear all
                </button>
              </div>

              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Start typing or paste your text here... Example: She go to school everyday."
                maxLength={20000}
                className="h-64 w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 p-5 leading-7 text-slate-800 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-300"
              />

              <div className="mt-3 flex justify-between text-xs text-slate-400">
                <span>{wordCount} words</span>
                <span>{text.length}/20,000 characters</span>
              </div>
            </div>

            {/* Corrected Text */}
            <div className="bg-slate-50/60 p-6">
              <div className="mb-4 flex items-center justify-between">
                <h4 className="font-semibold">Corrected Text</h4>

                {result && (
                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                    Completed
                  </span>
                )}
              </div>

              <div className="min-h-64 rounded-2xl border border-slate-200 bg-white p-5">
                {result ? (
                  <p className="whitespace-pre-wrap leading-7 text-slate-800">
                    {result}
                  </p>
                ) : (
                  <div className="flex min-h-56 flex-col items-center justify-center text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-2xl text-violet-600">
                      ✦
                    </div>
                    <p className="font-semibold text-slate-500">
                      Your improved text will appear here
                    </p>
                    <p className="mt-2 text-xs text-slate-400">
                      Start by entering your text
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs text-slate-400">
                  {result ? "Correction result" : "Waiting for input"}
                </span>

                {result && (
                  <button
                    onClick={copyText}
                    className="text-sm font-semibold text-violet-600 hover:text-violet-800"
                  >
                    {copied ? "✓ Copied!" : "Copy text"}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Action */}
          <div className="border-t border-slate-100 px-6 py-5">
            {error && (
              <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              onClick={correctText}
              disabled={loading || !text.trim()}
              className="w-full rounded-xl bg-violet-600 px-8 py-4 font-bold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-64"
            >
              {loading ? "Analyzing your text..." : "✦ Correct My Grammar"}
            </button>

            <p className="mt-3 text-xs text-slate-400">
              Powered by LanguageTool grammar checking technology.
            </p>
          </div>
        </div>

        {/* Results */}
        {result !== "" && (
          <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
            <h3 className="mb-2 text-xl font-bold">
              Writing Analysis
            </h3>

            <p className="mb-6 text-sm text-slate-500">
              Review the issues detected in your original text.
            </p>

            <div className="mb-7 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-violet-50 p-5">
                <p className="text-sm text-violet-700">
                  Issues detected
                </p>
                <p className="mt-2 text-3xl font-bold text-violet-800">
                  {mistakeCount}
                </p>
              </div>

              <div className="rounded-2xl bg-green-50 p-5">
                <p className="text-sm text-green-700">
                  Words in result
                </p>
                <p className="mt-2 text-3xl font-bold text-green-800">
                  {result.trim()
                    ? result.trim().split(/\s+/).length
                    : 0}
                </p>
              </div>
            </div>

            <h4 className="mb-4 font-bold">Detected suggestions</h4>

            {matches.length === 0 ? (
              <p className="rounded-xl bg-green-50 p-4 text-green-700">
                No issues were detected in your original text.
              </p>
            ) : (
              <div className="space-y-3">
                {matches.map((match, index) => (
                  <div
                    key={`${match.offset}-${index}`}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <p className="text-sm font-semibold text-slate-800">
                      {match.message}
                    </p>

                    <p className="mt-2 text-xs text-slate-500">
                      Category: {match.rule?.category?.name || "Writing"}
                    </p>

                    {match.replacements?.length > 0 && (
                      <p className="mt-2 text-sm text-violet-700">
                        Suggestion:{" "}
                        {match.replacements
                          .slice(0, 3)
                          .map((item) => item.value)
                          .join(", ")}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={copyText}
              className="mt-6 rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white hover:bg-slate-700"
            >
              {copied ? "✓ Copied!" : "Copy Corrected Text"}
            </button>

            <p className="mt-4 text-sm text-green-700">
              Your correction has been saved to the database.
            </p>
          </section>
        )}
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-6 pb-20">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold">
            Everything you need to write better
          </h2>
          <p className="mt-3 text-slate-500">
            Simple tools for confident communication.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: "✎",
              title: "Grammar Check",
              desc: "Identify and correct grammatical errors.",
            },
            {
              icon: "✓",
              title: "Spell Check",
              desc: "Find spelling mistakes and suggested replacements.",
            },
            {
              icon: "≡",
              title: "Punctuation",
              desc: "Improve punctuation and sentence structure.",
            },
            {
              icon: "↗",
              title: "Easy Copy",
              desc: "Copy your corrected writing instantly.",
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mb-4 text-2xl text-violet-600">
                {feature.icon}
              </div>
              <h3 className="mb-2 font-bold">{feature.title}</h3>
              <p className="text-sm leading-6 text-slate-500">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 px-6 py-8 text-slate-300">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 sm:flex-row">
          <div>
            <p className="text-lg font-bold text-white">
              GrammarFix AI
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Your smart writing companion.
            </p>
          </div>

          <p className="self-center text-xs text-slate-500">
            © 2026 GrammarFix AI. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}
