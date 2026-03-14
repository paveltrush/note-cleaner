import { useState } from "react";

function App() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");

  const beautify = async () => {
    const res = await fetch("http://localhost:8000/api/beautify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ text: input })
    });

    const data = await res.json();
    console.log(data)
    setOutput(data.html);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 text-slate-900">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col gap-2">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Note Cleaner
          </h1>
          <p className="max-w-2xl text-sm text-slate-600 sm:text-base">
            Paste messy notes on the left, click <span className="font-medium">Beautify</span>, and preview the cleaned HTML on the right.
          </p>
        </header>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-sm font-medium text-slate-700">
                Editor & Preview
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setInput("");
                  setOutput("");
                }}
                className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300"
              >
                Clear
              </button>

              <button
                type="button"
                onClick={beautify}
                className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
              >
                Beautify
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-0 md:grid-cols-2">
            <section className="p-4 sm:p-6 md:border-r md:border-slate-200">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-700">Input</h2>
                <span className="text-xs text-slate-500">
                  {input.length.toLocaleString()} chars
                </span>
              </div>

              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste your notes here…"
                className="min-h-[320px] w-full resize-y rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-sm leading-6 text-slate-900 shadow-inner placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
              />
              <p className="mt-3 text-xs text-slate-500">
                Tip: Use <span className="font-medium">Shift+Enter</span> for new lines.
              </p>
            </section>

            <section className="p-4 sm:p-6">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-700">Preview</h2>
                <span className="text-xs text-slate-500">Rendered HTML</span>
              </div>

              <div className="min-h-[320px] w-full overflow-auto rounded-xl border border-slate-200 bg-white p-4 shadow-inner">
                {output ? (
                  <div
                    className="prose prose-slate max-w-none prose-headings:tracking-tight prose-a:text-slate-900"
                    dangerouslySetInnerHTML={{ __html: output }}
                  />
                ) : (
                  <div className="flex min-h-[280px] items-center justify-center text-sm text-slate-500">
                    Nothing to preview yet.
                  </div>
                )}
              </div>

              <p className="mt-3 text-xs text-slate-500">
                Note: rendering HTML uses <span className="font-medium">dangerouslySetInnerHTML</span>; ensure the backend sanitizes output.
              </p>
            </section>
          </div>
        </div>

        <footer className="mt-8 text-xs text-slate-500">
          Built with React + Tailwind.
        </footer>
      </div>
    </div>
  );
}

export default App;