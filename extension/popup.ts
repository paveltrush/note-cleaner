type NoteCleanerWindow = Window & { __NOTE_CLEANER__?: { API_BASE?: string } };

const API_BASE =
  (window as NoteCleanerWindow).__NOTE_CLEANER__?.API_BASE ?? "http://localhost:8000";

// NEW: preset constants (UI labels + request values). Prompts live in backend.
const MODE_BASIC = "basic";
const MODE_EMAIL = "email";
const MODE_WORK_CHAT = "work_chat";
const MODE_STUDENT_NOTES = "student_notes";
const MODE_TASKS = "tasks";

type Mode =
  | typeof MODE_BASIC
  | typeof MODE_EMAIL
  | typeof MODE_WORK_CHAT
  | typeof MODE_STUDENT_NOTES
  | typeof MODE_TASKS;

const inputEl = document.getElementById("input") as HTMLTextAreaElement | null;
const outputEl = document.getElementById("output") as HTMLDivElement | null;
const statusEl = document.getElementById("status") as HTMLDivElement | null;
const inCountEl = document.getElementById("inCount") as HTMLSpanElement | null;

const beautifyBtn = document.getElementById("beautifyBtn") as HTMLButtonElement | null;
const clearBtn = document.getElementById("clearBtn") as HTMLButtonElement | null;
const copyBtn = document.getElementById("copyBtn") as HTMLButtonElement | null;
const exportBtn = document.getElementById("exportBtn") as HTMLButtonElement | null;

const notesDropdownEl = document.getElementById("notesDropdown") as HTMLSelectElement | null;
const saveNoteBtnEl = document.getElementById("saveNoteBtn") as HTMLButtonElement | null;

const modeSelectEl = document.getElementById("modeSelect") as HTMLSelectElement | null;

let isBeautifying = false;
let lastMarkdown = "";

function must<T>(el: T | null, id: string): T {
  if (!el) throw new Error(`Missing element #${id}`);
  return el;
}

const $input = must(inputEl, "input");
const $output = must(outputEl, "output");
const $status = must(statusEl, "status");
const $inCount = must(inCountEl, "inCount");

const $beautify = must(beautifyBtn, "beautifyBtn");
const $clear = must(clearBtn, "clearBtn");
const $copy = must(copyBtn, "copyBtn");
const $export = must(exportBtn, "exportBtn");

const $notesDropdown = must(notesDropdownEl, "notesDropdown");
const $saveNote = must(saveNoteBtnEl, "saveNoteBtn");

interface SavedNote {
  name: string;
  input: string;
  markdown: string;
  savedAt: string;
}

interface Draft {
  input: string;
  markdown: string;
}

function debounce<T extends (...args: unknown[]) => void>(fn: T, ms: number): T {
  let timer: ReturnType<typeof setTimeout>;
  return ((...args: unknown[]) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  }) as T;
}

const $modeSelect = modeSelectEl; // don't hard-require it yet

function getSelectedMode(): Mode {
  const v = ($modeSelect?.value || MODE_BASIC) as Mode;
  return (
    v === MODE_BASIC ||
    v === MODE_EMAIL ||
    v === MODE_WORK_CHAT ||
    v === MODE_STUDENT_NOTES ||
    v === MODE_TASKS
  )
    ? v
    : MODE_BASIC;
}

function setStatus(msg: string) {
  $status.textContent = msg;
}
function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => {
    const map: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };
    return map[c] ?? c;
  });
}

// Minimal markdown-to-HTML-ish preview (headings, bullets, blockquotes, bold)
function renderPreview(md: string) {
  const lines = (md || "").split("\n");
  const out: string[] = [];
  let inUl = false;

  const closeUl = () => {
    if (inUl) {
      out.push("</ul>");
      inUl = false;
    }
  };

  for (const raw of lines) {
    const line = raw.replace(/\r$/, "");

    if (!line.trim()) {
      closeUl();
      continue;
    }

    if (line.startsWith("## ")) {
      closeUl();
      out.push(`<h2>${escapeHtml(line.slice(3))}</h2>`);
      continue;
    }
    if (line.startsWith("### ")) {
      closeUl();
      out.push(`<h3>${escapeHtml(line.slice(4))}</h3>`);
      continue;
    }
    if (line.startsWith("> ")) {
      closeUl();
      out.push(`<blockquote>${escapeHtml(line.slice(2))}</blockquote>`);
      continue;
    }
    if (line.startsWith("- ")) {
      if (!inUl) {
        out.push("<ul>");
        inUl = true;
      }
      const li = escapeHtml(line.slice(2)).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
      out.push(`<li>${li}</li>`);
      continue;
    }

    closeUl();
    const p = escapeHtml(line).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    out.push(`<p>${p}</p>`);
  }

  closeUl();
  return out.join("\n");
}

function setBusy(busy: boolean) {
  isBeautifying = busy;
  $beautify.disabled = busy || !$input.value.trim();
  $clear.disabled = busy;
  $copy.disabled = busy || !lastMarkdown.trim();
  $export.disabled = busy || !lastMarkdown.trim();  // renamed
  $saveNote.disabled = busy || !$input.value.trim();  // new Save button
  $beautify.textContent = busy ? "Beautifying..." : "Beautify";
}

function updateCountsAndButtons() {
  const n = $input.value.length;
  $export.disabled = isBeautifying || !lastMarkdown.trim();  // renamed
  $saveNote.disabled = isBeautifying || !$input.value.trim();  // new Save button
  $inCount.textContent = `${n.toLocaleString()} chars`;
  setBusy(isBeautifying); // recompute disabled state based on current text/output
}

async function beautify() {
  const text = $input.value;
  if (!text.trim() || isBeautifying) return;

  const mode = getSelectedMode(); // NEW

  setBusy(true);
  setStatus("Calling /api/beautify ...");

  try {
    const res = await fetch(`${API_BASE}/api/beautify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // send mode to backend
      body: JSON.stringify({ text, mode }),
    });

    if (!res.ok) throw new Error(`Beautify failed (${res.status})`);

    const data: { markdown?: string } = await res.json();
    lastMarkdown = data.markdown ?? "";

    $output.innerHTML = lastMarkdown.trim()
      ? renderPreview(lastMarkdown)
      : `<div class="muted">No output.</div>`;

    setStatus("Done");
    void saveDraft();
  } catch (e: any) {
    setStatus(String(e?.message ?? e));
  } finally {
    setBusy(false);
  }
}
function clearAll() {
  if (isBeautifying) return;

  $input.value = "";
  lastMarkdown = "";
  $output.innerHTML = `<div class="muted">Beautified markdown will appear here.</div>`;
  setStatus("Cleared");
  updateCountsAndButtons();

  void chrome.storage.local.remove("draft");
}

async function saveDraft(): Promise<void> {
  const draft: Draft = { input: $input.value, markdown: lastMarkdown };
  await chrome.storage.local.set({ draft });
}

async function loadDraft(): Promise<void> {
  const { draft } = await chrome.storage.local.get("draft");
  if (!draft) return;
  const d = draft as Draft;
  if (!d.input?.trim()) return;

  $input.value = d.input;
  lastMarkdown = d.markdown ?? "";
  $output.innerHTML = lastMarkdown.trim()
    ? renderPreview(lastMarkdown)
    : `<div class="muted">Beautified markdown will appear here.</div>`;
  updateCountsAndButtons();
  setStatus("Draft restored");
}

async function copyMarkdown() {
  if (!lastMarkdown.trim()) return;

  try {
    await navigator.clipboard.writeText(lastMarkdown);
    setStatus("Copied markdown to clipboard");
  } catch {
    // Fallback (rarely needed)
    const ta = document.createElement("textarea");
    ta.value = lastMarkdown;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    setStatus("Copied markdown to clipboard");
  }
}

async function saveZip() {
  if (!lastMarkdown.trim() || isBeautifying) return;

  setStatus("Downloading DOCX+PDF ZIP ...");
  $export.disabled = true;

  try {
    const res = await fetch(`${API_BASE}/api/export`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markdown: lastMarkdown })
    });

    if (!res.ok) throw new Error(`Export failed (${res.status})`);

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "note-cleaned.zip";
    document.body.appendChild(a);
    a.click();
    a.remove();

    URL.revokeObjectURL(url);
    setStatus("Downloaded");
  } catch (e: any) {
    setStatus(String(e?.message ?? e));
  } finally {
    updateCountsAndButtons();
  }
}

// Wire up events
$beautify.addEventListener("click", () => void beautify());
$clear.addEventListener("click", () => clearAll());
$copy.addEventListener("click", () => void copyMarkdown());
$export.addEventListener("click", () => void saveZip());

const debouncedSaveDraft = debounce(() => void saveDraft(), 500);
$input.addEventListener("input", () => {
  updateCountsAndButtons();
  debouncedSaveDraft(); // ADD: auto-save draft on input
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") void saveDraft();
});

async function loadSelectedTextFromContextMenu() {
  // chrome.storage.session exists in MV3
  const { selectedText } = await chrome.storage.session.get("selectedText");
  if (typeof selectedText === "string" && selectedText.trim()) {
    $input.value = selectedText;
    // Clear it so old selections don't keep reappearing
    await chrome.storage.session.remove("selectedText");
    updateCountsAndButtons();
    setStatus("Loaded selection");
    // Optional: auto-run beautify immediately
    await beautify();
  }
}

async function loadNotesDropdown(): Promise<void> {
  const { savedNotes } = await chrome.storage.local.get("savedNotes");
  const notes: SavedNote[] = Array.isArray(savedNotes) ? savedNotes : [];
  $notesDropdown.innerHTML = '<option value="">— Saved notes —</option>';
  notes.forEach((note, index) => {
    const opt = document.createElement("option");
    opt.value = String(index);
    opt.textContent = note.name;
    $notesDropdown.appendChild(opt);
  });
}

async function saveCurrentNote(): Promise<void> {
  const inputText = $input.value.trim();
  if (!inputText) { setStatus("Nothing to save"); return; }

  // Auto-beautify first if markdown hasn't been generated yet
  if (!lastMarkdown.trim()) {
    setStatus("Beautifying before saving…");
    await beautify();
    // If it still failed (e.g. API error), abort the save
    if (!lastMarkdown.trim()) {
      setStatus("Beautify failed — note not saved");
      return;
    }
  }

  $saveNote.disabled = true;
  setStatus("Generating note name…");

  try {
    const res = await fetch(`${API_BASE}/api/generate-note-name`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: inputText }),
    });
    if (!res.ok) throw new Error(`Name generation failed (${res.status})`);
    const { name } = await res.json() as { name: string };

    const { savedNotes } = await chrome.storage.local.get("savedNotes");
    const notes: SavedNote[] = Array.isArray(savedNotes) ? savedNotes : [];
    notes.unshift({
      name,
      input: inputText,       // original raw text
      markdown: lastMarkdown, // guaranteed non-empty now
      savedAt: new Date().toISOString(),
    });
    await chrome.storage.local.set({ savedNotes: notes });
    await chrome.storage.local.remove("draft");
    // Clear form for new note
    $input.value = "";
    lastMarkdown = "";
    $output.innerHTML = `<div class="muted">Beautified markdown will appear here.</div>`;
    $notesDropdown.value = "";
    updateCountsAndButtons();
    await loadNotesDropdown();
    setStatus(`Saved: "${name}"`);
  } catch (e: any) {
    setStatus(`Save failed: ${e?.message ?? e}`);
  } finally {
    updateCountsAndButtons();
  }
}


$saveNote.addEventListener("click", () => void saveCurrentNote());

$notesDropdown.addEventListener("change", async () => {
  const idx = $notesDropdown.value;
  if (!idx) return;
  const { savedNotes } = await chrome.storage.local.get("savedNotes");
  const notes: SavedNote[] = Array.isArray(savedNotes) ? savedNotes : [];
  const note = notes[Number(idx)];
  if (!note) return;

  $input.value = note.input;
  lastMarkdown = note.markdown;
  $output.innerHTML = lastMarkdown.trim()
    ? renderPreview(lastMarkdown)
    : `<div class="muted">No output.</div>`;
  updateCountsAndButtons();
  setStatus(`Loaded: "${note.name}"`);
});

// Initial state
updateCountsAndButtons();
setStatus("Ready");

loadNotesDropdown().catch(console.error);

// Load draft first, then context menu selection takes priority if present
loadDraft()
  .then(() => loadSelectedTextFromContextMenu())
  .catch((e) => console.error("Init failed:", e));