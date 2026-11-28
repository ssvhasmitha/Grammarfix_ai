
"use client";

import { useState } from "react";

type Match = {
  message: string;
  offset: number;
  length: number;
  replacements: { value: string }[];
  rule?: { category?: { name?: string } };
};

export default function Home() {
  const [text, setText] = useState("");
  const [result, setResult] = useState("");
  const [matches, setMatches] = useState<Match[]>([]);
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

    try {
      const response = await fetch("/api/correct", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Correction failed.");
      }

      setResult(data.correctedText);
      setMatches(data.matches || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy. Please select and copy the text.");
    }
  }

  function clearText() {
    setText("");
    setResult("");
    setMatches([]);
    setError("");
    setCopied(false);
  }

  return (
    <main className="min-h-screen bg-[#f7f8fc] text-slate-900">

      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-600 text-white flex items-center justify-center text-xl font-bold">
              G
            </div>

            <div>
              <h1 className="font-bold text-xl tracking-tight">
                GrammarFix <span className="text-violet-600">AI</span>
              </h1>
              <p className="text-xs text-slate-500">
                Intelligent Writing Assistant
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#editor" className="hover:text-violet-600">Grammar Checker</a>
            <a href="#features" className="hover:text-violet-600">Features</a>
            <span className="bg-violet-50 text-violet-700 px-4 py-2 rounded-full">
              Free Tool
            </span>
          </div>

        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-5xl mx-auto text-center px-6 pt-16 pb-10">

        <div className="inline-flex items-center gap-2 rounded-full bg-violet-100 text-violet-700 px-4 py-2 text-sm font-semibold mb-6">
          ✦ Smart Writing Technology
        </div>

        <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
          Write better.
          <br />
          <span className="text-violet-600">
            Communicate smarter.
          </span>
        </h2>

        <p className="text-slate-500 max-w-2xl mx-auto mt-6 text-lg leading-relaxed">
          Improve your writing with intelligent grammar,
          spelling and punctuation correction. Make every
          sentence clear, confident and professional.
        </p>

      </section>

      {/* Main Editor */}
      <section id="editor" className="max-w-6xl mx-auto px-5 pb-16">

        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/60 overflow-hidden">

          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg">Writing Workspace</h3>
              <p className="text-sm text-slate-500 mt-1">
                Enter your text and let GrammarFix improve it.
              </p>
            </div>

            <span className="hidden sm:inline-block text-xs font-semibold bg-green-50 text-green-700 px-3 py-2 rounded-full">
              ● Ready to check
            </span>
          </div>

          <div className="grid md:grid-cols-2">

            {/* Input */}
            <div className="p-6 md:border-r border-slate-100">

              <div className="flex justify-between items-center mb-4">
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
                placeholder="Start typing or paste your text here...

Example: She go to school everyday."
                className="w-full h-64 resize-none bg-slate-50 border border-slate-200 rounded-2xl p-5 text-slate-800 leading-7 outline-none focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition"
              />

              <div className="flex justify-between text-xs text-slate-400 mt-3">
                <span>{wordCount} words</span>
                <span>{text.length} characters</span>
              </div>

            </div>

            {/* Output */}
            <div className="p-6 bg-slate-50/60">

              <div className="flex justify-between items-center mb-4">
                <h4 className="font-semibold">Corrected Text</h4>

                {result && (
                  <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full font-semibold">
                    Completed
                  </span>
                )}
              </div>

              <div className="w-full min-h-64 bg-white border border-slate-200 rounded-2xl p-5">

                {result ? (
                  <p className="whitespace-pre-wrap leading-7 text-slate-800">
                    {result}
                  </p>
                ) : (
                  <div className="min-h-56 flex flex-col items-center justify-center text-center">
                    <div className="w-14 h-14 rounded-2xl bg-violet-100 text-violet-600 flex items-center justify-center text-2xl mb-4">
                      ✦
                    </div>
                    <p className="font-semibold text-slate-500">
                      Your improved text will appear here
                    </p>
                    <p className="text-xs text-slate-400 mt-2">
                      Start by entering your text
                    </p>
                  </div>
                )}

              </div>

              <div className="flex justify-between items-center mt-3">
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
          <div className="px-6 py-5 border-t border-slate-100">

            {error && (
              <p className="text-red-600 bg-red-50 rounded-xl p-3 mb-4 text-sm">
                {error}
              </p>
            )}

            <button
              onClick={correctText}
              disabled={loading}
              className="w-full sm:w-auto sm:min-w-64 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white font-bold px-8 py-4 rounded-xl shadow-lg shadow-violet-200 transition"
            >
              {loading ? "Analyzing your text..." : "✦  Correct My Grammar"}
            </button>

            <p className="text-xs text-slate-400 mt-3">
              Powered by LanguageTool grammar checking technology.
            </p>

          </div>

        </div>

        {/* Results */}
        {result && (
          <div className="mt-8 bg-white border border-slate-200 rounded-3xl p-7 shadow-sm">

            <h3 className="text-xl font-bold mb-2">
              Writing Analysis
            </h3>

            <p className="text-sm text-slate-500 mb-6">
              Review the issues detected in your original text.
            </p>

            <div className="grid grid-cols-2 gap-4 mb-7">

              <div className="bg-violet-50 rounded-2xl p-5">
                <p className="text-sm text-violet-700">Issues detected</p>
                <p className="text-3xl font-bold text-violet-800 mt-2">
                  {matches.length}
                </p>
              </div>

              <div className="bg-green-50 rounded-2xl p-5">
                <p className="text-sm text-green-700">Words in result</p>
                <p className="text-3xl font-bold text-green-800 mt-2">
                  {result.trim() ? result.trim().split(/\s+/).length : 0}
                </p>
              </div>

            </div>

            <h4 className="font-bold mb-4">Detected suggestions</h4>

            {matches.length === 0 ? (
              <p className="text-green-700 bg-green-50 p-4 rounded-xl">
                No issues were detected in your original text.
              </p>
            ) : (
              <div className="space-y-3">
                {matches.map((match, index) => (
                  <div
                    key={index}
                    className="border border-slate-200 rounded-xl p-4"
                  >
                    <p className="text-sm font-semibold text-slate-800">
                      {match.message}
                    </p>

                    <p className="text-xs text-slate-500 mt-2">
                      Category: {match.rule?.category?.name || "Writing"}
                    </p>

                    {match.replacements?.length > 0 && (
                      <p className="text-sm text-violet-700 mt-2">
                        Suggestion: {match.replacements
                          .slice(0, 3)
                          .map((item) => item.value)
                          .join(", ")}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

          </div>
        )}

      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-6 pb-20">

        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold">
            Everything you need to write better
          </h2>
          <p className="text-slate-500 mt-3">
            Simple tools for confident communication.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">

          {[
            {
              icon: "✎",
              title: "Grammar Check",
              desc: "Identify and correct grammatical errors."
            },
            {
              icon: "✓",
              title: "Spell Check",
              desc: "Find spelling mistakes and suggested replacements."
            },
            {
              icon: "≡",
              title: "Punctuation",
              desc: "Improve punctuation and sentence structure."
            },
            {
              icon: "↗",
              title: "Easy Copy",
              desc: "Copy your corrected writing instantly."
            }
          ].map((feature) => (
            <div
              key={feature.title}
              className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-lg hover:-translate-y-1 transition"
            >
              <div className="text-2xl text-violet-600 mb-4">
                {feature.icon}
              </div>
              <h3 className="font-bold mb-2">{feature.title}</h3>
              <p className="text-sm text-slate-500 leading-6">
                {feature.desc}
              </p>
            </div>
          ))}

        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-300 px-6 py-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between gap-4">
          <div>
            <p className="font-bold text-white text-lg">
              GrammarFix AI
            </p>
            <p className="text-xs text-slate-400 mt-2">
              Your smart writing companion.
            </p>
          </div>

          <p className="text-xs text-slate-500 self-center">
            © 2026 GrammarFix AI. All rights reserved.
          </p>
        </div>
      </footer>

    </main>
  );
}
