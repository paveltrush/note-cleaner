import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";

function App() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [isBeautifying, setIsBeautifying] = useState(false);

  useEffect(() => {
    document.title = "Note Cleaner";
  }, []);

  const beautify = async () => {
    if (!input.trim() || isBeautifying) return;

    try {
      setIsBeautifying(true);

      const res = await fetch("https://note-cleaner.com/api/beautify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input })
      });

      if (!res.ok) throw new Error("Beautify failed");

      const data = await res.json();
      setOutput(data.markdown ?? "");
    } finally {
      setIsBeautifying(false);
    }
  }

  const save = async () => {
    if (!output.trim()) return;

    const res = await fetch("https://note-cleaner.com/api/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markdown: output })
    });

    if (!res.ok) throw new Error("Export failed");

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "note-cleaned.zip";
    document.body.appendChild(a);
    a.click();
    a.remove();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-8 text-4xl font-bold text-gray-900">Note Cleaner</h1>
        <div className="flex justify-between mb-6">
          <div className="flex gap-4">
            <button
              onClick={beautify}
              className="rounded-lg bg-blue-600 px-8 py-3 text-lg font-semibold text-white shadow-md transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
               {isBeautifying ? "Beautifying..." : "Beautify"}
            </button>
            <button
              onClick={() => {
                if (isBeautifying) return;
                
                setInput("");
                setOutput("");
              }}
              className="rounded-lg bg-gray-400 px-8 py-3 text-lg font-semibold text-white shadow-md transition hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2"
            >
              Clear
            </button>
           
          </div>
          <button
              onClick={save}
              disabled={!output.trim()}
              className="justify-end rounded-lg bg-emerald-600 px-8 py-3 text-lg font-semibold text-white shadow-md transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
            >
              Save
            </button>
        </div>


        <div className="grid grid-cols-2 gap-6">
          <div className="flex flex-col">
            <h2 className="mb-3 text-xl font-semibold text-gray-700">Input Text</h2>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste your messy notes here..."
              className="h-[600px] resize-none rounded-lg border border-gray-300 bg-white p-4 text-gray-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex flex-col">
            <h2 className="mb-3 text-xl font-semibold text-gray-700">Formatted Output</h2>
            <div className="h-[600px] overflow-auto rounded-lg border border-gray-300 bg-white p-6 shadow-sm">
              {output ? (
                <div className="prose prose-lg max-w-none">
                  <ReactMarkdown>{output}</ReactMarkdown>
                </div>
              ) : (
                <p className="text-gray-400">Formatted notes will appear here...</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;