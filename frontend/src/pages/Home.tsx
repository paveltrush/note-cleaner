import { useEffect } from "react";
import { useCanonical } from "../useCanonical";

const CHROME_STORE_URL =
  import.meta.env.VITE_CHROME_STORE_URL ?? "https://chromewebstore.google.com/";

const problems = [
  {
    title: "Information gets lost",
    text: "Useful information disappears among dozens of open tabs.",
  },
  {
    title: "Notes become messy",
    text: "Copied snippets pile up and become difficult to revisit.",
  },
  {
    title: "Formatting takes time",
    text: "Manually cleaning up copied text wastes minutes you don't have.",
  },
];

const steps = [
  {
    title: "Save",
    text: "Select useful text on any webpage and send it to Note Cleaner.",
  },
  {
    title: "Organize with AI",
    text: "Messy text becomes clean, structured markdown with headings and lists.",
  },
  {
    title: "Keep the meaning",
    text: "Your original wording stays intact. Nothing is rewritten or invented.",
  },
  {
    title: "Copy or export",
    text: "Copy the result to your clipboard or export it as a file.",
  },
];

const features = [
  {
    title: "Save notes in your browser",
    text: "Notes are stored locally and named automatically, so you can come back to them anytime.",
  },
  {
    title: "Organize messy text",
    text: "Turn raw, unstructured text into readable sections, lists, and highlights.",
  },
  {
    title: "Preserve original meaning",
    text: "The wording stays as you wrote it. Only the structure changes.",
  },
  {
    title: "Copy and export",
    text: "One click to copy markdown or export your note.",
  },
];

const useCases = [
  { title: "Research & studying", text: "Collect facts from multiple sources and keep them organized." },
  { title: "Reading articles", text: "Capture key passages without leaving the page." },
  { title: "Work & meeting notes", text: "Turn rough meeting notes into clear action items and deadlines." },
  { title: "Personal ideas", text: "Gather ideas and information in one tidy place." },
];

const faqs = [
  {
    q: "What is Note Cleaner?",
    a: "Note Cleaner is a Chrome extension that turns messy text into clean, structured notes.",
  },
  {
    q: "How does it work?",
    a: "Select or paste text, click Beautify, and AI organizes it into headings, lists, and highlights. You can then save, copy, or export the result.",
  },
  {
    q: "Does it rewrite my notes?",
    a: "No. It only structures your text. The original wording and meaning are preserved.",
  },
  {
    q: "Where are my notes saved?",
    a: "Saved notes are stored locally in your browser. Text is sent to our server only for formatting and naming, and is not permanently stored.",
  },
  {
    q: "Can I export my notes?",
    a: "Yes. You can copy your note as markdown or export it as a file.",
  },
  {
    q: "Is Note Cleaner free?",
    a: "Yes, Note Cleaner is currently free to use.", // TODO: update if pricing changes
  },
];

const beforeText = `meeting w/ design team thurs
need to finish landing page copy by friday!!
john said budget approved 5k
todo: send mockups, book review call
next sprint starts june 3`;

const afterMarkdown = `## Design Team Meeting
- Thursday meeting with design team
- John said budget approved: **5k**

## Action Items
- **Finish** landing page copy
  **⚠️ Deadline: Friday**
- **Send** mockups
- **Book** review call

## Upcoming
- Next sprint starts **June 3**`;

function InstallButton({ className = "" }: { className?: string }) {
  return (
    <a
      href={CHROME_STORE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white shadow hover:bg-blue-700 ${className}`}
    >
      Install Chrome Extension
    </a>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-10 text-center text-3xl font-bold text-gray-900">{children}</h2>;
}

export default function Home() {
  useCanonical("/");
  useEffect(() => {
    document.title = "Note Cleaner – Turn messy text into clean notes";
  }, []);

  return (
    <div className="min-h-screen bg-white text-gray-800">
      {/* 1. Hero */}
      <section className="bg-gradient-to-b from-blue-50 to-white px-6 py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
          <div>
            <h1 className="text-4xl font-extrabold leading-tight text-gray-900 md:text-5xl">
              Turn messy text into clean, organized notes
            </h1>
            <p className="mt-6 text-lg text-gray-600">
              Save useful information from any webpage, let AI structure it, and keep your original
              meaning. Copy or export in one click.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <InstallButton />
              <a href="#how-it-works" className="font-medium text-blue-600 hover:underline">
                See how it works →
              </a>
            </div>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-2 shadow-xl">
            <img
              src="/promotion/Note Cleaner_ Clear Interent Notes.png"
              alt="Note Cleaner extension popup"
              className="w-full rounded-lg"
            />
          </div>
        </div>
      </section>

      {/* 2. Problem */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <SectionTitle>Sound familiar?</SectionTitle>
          <div className="grid gap-6 md:grid-cols-3">
            {problems.map((p) => (
              <div key={p.title} className="rounded-xl border border-gray-200 bg-gray-50 p-6">
                <h3 className="mb-2 text-xl font-semibold text-gray-900">{p.title}</h3>
                <p className="text-gray-600">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. How it works */}
      <section id="how-it-works" className="bg-gray-50 px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <SectionTitle>How Note Cleaner works</SectionTitle>
          <div className="grid gap-6 md:grid-cols-4">
            {steps.map((s, i) => (
              <div key={s.title} className="rounded-xl bg-white p-6 shadow-sm">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
                  {i + 1}
                </div>
                <h3 className="mb-2 text-lg font-semibold text-gray-900">{s.title}</h3>
                <p className="text-gray-600">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Features */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <SectionTitle>Features</SectionTitle>
          <div className="grid gap-6 md:grid-cols-2">
            {features.map((f) => (
              <div key={f.title} className="rounded-xl border border-gray-200 p-6">
                <h3 className="mb-2 text-xl font-semibold text-gray-900">✓ {f.title}</h3>
                <p className="text-gray-600">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Use cases */}
      <section className="bg-gray-50 px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <SectionTitle>Made for how you work</SectionTitle>
          <div className="grid gap-6 md:grid-cols-4">
            {useCases.map((u) => (
              <div key={u.title} className="rounded-xl bg-white p-6 shadow-sm">
                <h3 className="mb-2 text-lg font-semibold text-gray-900">{u.title}</h3>
                <p className="text-gray-600">{u.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Screenshots / before-after */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <SectionTitle>See the difference</SectionTitle>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-red-500">Before</p>
              <pre className="h-full whitespace-pre-wrap rounded-xl border border-gray-200 bg-gray-50 p-6 font-sans text-gray-700">
                {beforeText}
              </pre>
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-green-600">After</p>
              <pre className="h-full whitespace-pre-wrap rounded-xl border border-green-200 bg-green-50 p-6 font-sans text-gray-800">
                {afterMarkdown}
              </pre>
            </div>
          </div>
          <div className="mt-10 rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
            <img
              src="/promotion/before_after.png"
              alt="Note Cleaner interface showing a before and after example"
              className="w-full rounded-lg"
            />
          </div>
        </div>
      </section>

      {/* 7. FAQ */}
      <section className="bg-gray-50 px-6 py-20">
        <div className="mx-auto max-w-3xl">
          <SectionTitle>Frequently asked questions</SectionTitle>
          <div className="space-y-4">
            {faqs.map((f) => (
              <details key={f.q} className="group rounded-xl bg-white p-5 shadow-sm">
                <summary className="cursor-pointer text-lg font-semibold text-gray-900">{f.q}</summary>
                <p className="mt-3 text-gray-600">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA + footer */}
      <section className="px-6 py-20 text-center">
        <h2 className="mb-6 text-3xl font-bold text-gray-900">Start cleaning your notes today</h2>
        <InstallButton />
      </section>

      <footer className="border-t border-gray-200 px-6 py-8 text-center text-sm text-gray-500">
        <a href="/privacy" className="hover:underline">
          Privacy Policy
        </a>
        <span className="mx-2">·</span>
        <span>© {new Date().getFullYear()} Note Cleaner</span>
      </footer>
    </div>
  );
}