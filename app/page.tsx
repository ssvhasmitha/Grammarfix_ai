
"use client";

import { useState } from "react";

export default function Home() {
  const [text, setText] = useState("");
  const [correctedText, setCorrectedText] = useState("");
  const [mistakeCount, setMistakeCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCorrect() {
    if (!text.trim()) {
      setError("Please enter some text first.");
      return;
    }

    setLoading(true);
    setError("");
    setCorrectedText("");
    setMistakeCount(0);

    try {
      const response = await fetch("/api/correct", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
      });

      // Read the response as text first to avoid JSON parsing crashes
      const responseText = await response.text();

      if (!responseText) {
        throw new Error(
          "The server returned an empty response. Check your VS Code terminal."
        );
      }

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        console.error("Invalid server response:", responseText);
        throw new Error(
          "The server returned an invalid response. Check your VS Code terminal."
        );
      }

      if (!response.ok) {
        throw new Error(data.error || "Correction failed.");
      }

      setCorrectedText(data.correctedText || "");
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

  async function handleCopy() {
    if (!correctedText) return;

    try {
      await navigator.clipboard.writeText(correctedText);
      alert("Corrected text copied!");
    } catch {
      setError("Unable to copy the text.");
    }
  }

  function handleClear() {
    setText("");
    setCorrectedText("");
    setMistakeCount(0);
    setError("");
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-12 text-slate-900">
      <div className="mx-auto max-w-4xl">
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-bold text-indigo-700">
            GrammarFix AI
          </h1>
          <p className="mt-3 text-slate-600">
            Correct grammar and spelling. Make every sentence better.
          </p>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <label
            htmlFor="inputText"
            className="mb-3 block font-semibold"
          >
            Enter your text
          </label>

          <textarea
            id="inputText"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type or paste your sentences here..."
            rows={8}
            className="w-full resize-y rounded-xl border border-slate-300 p-4 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              onClick={handleCorrect}
              disabled={loading || !text.trim()}
              className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Correcting..." : "Correct Grammar"}
            </button>

            <button
              onClick={handleClear}
              disabled={loading}
              className="rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              Clear
            </button>
          </div>

          {error && (
            <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}
        </section>

        {correctedText !== "" && (
          <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold">Corrected Text</h2>

              <span className="rounded-full bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700">
                {mistakeCount} mistake(s) found
              </span>
            </div>

            <div className="whitespace-pre-wrap rounded-xl bg-slate-50 p-5 leading-7">
              {correctedText}
            </div>

            <button
              onClick={handleCopy}
              className="mt-4 rounded-lg bg-slate-900 px-5 py-3 font-semibold text-white hover:bg-slate-700"
            >
              Copy Corrected Text
            </button>

            <p className="mt-4 text-sm text-green-700">
              Your correction has been saved to the database.
            </p>
          </section>
        )}

        <footer className="mt-12 text-center text-sm text-slate-500">
          GrammarFix AI | Powered by LanguageTool
        </footer>
      </div>
    </main>
  );
}
