import { useState } from "react";
import ReactMarkdown from "react-markdown";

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
    setOutput(data.markdown);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-8 text-4xl font-bold text-gray-900">Note Cleaner</h1>
        
        <div className="mb-6 flex gap-4">
          <button
            onClick={beautify}
            className="rounded-lg bg-blue-600 px-8 py-3 text-lg font-semibold text-white shadow-md transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Beautify
          </button>
          <button
            onClick={() => {
              setInput("");
              setOutput("");
            }}
            className="rounded-lg bg-gray-400 px-8 py-3 text-lg font-semibold text-white shadow-md transition hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2"
          >
            Clear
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