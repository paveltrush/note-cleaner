"use strict";
const API_BASE = window.__NOTE_CLEANER__?.API_BASE ?? "http://localhost:8000";
// NEW: preset constants (UI labels + request values). Prompts live in backend.
const MODE_BASIC = "basic";
const MODE_EMAIL = "email";
const MODE_WORK_CHAT = "work_chat";
const MODE_STUDENT_NOTES = "student_notes";
const MODE_TASKS = "tasks";
const inputEl = document.getElementById("input");
const outputEl = document.getElementById("output");
const statusEl = document.getElementById("status");
const inCountEl = document.getElementById("inCount");
const beautifyBtn = document.getElementById("beautifyBtn");
const clearBtn = document.getElementById("clearBtn");
const copyBtn = document.getElementById("copyBtn");
const saveBtn = document.getElementById("saveBtn");
const modeSelectEl = document.getElementById("modeSelect");
let isBeautifying = false;
let lastMarkdown = "";
function must(el, id) {
    if (!el)
        throw new Error(`Missing element #${id}`);
    return el;
}
const $input = must(inputEl, "input");
const $output = must(outputEl, "output");
const $status = must(statusEl, "status");
const $inCount = must(inCountEl, "inCount");
const $beautify = must(beautifyBtn, "beautifyBtn");
const $clear = must(clearBtn, "clearBtn");
const $copy = must(copyBtn, "copyBtn");
const $save = must(saveBtn, "saveBtn");
const $modeSelect = modeSelectEl; // don't hard-require it yet
function getSelectedMode() {
    const v = ($modeSelect?.value || MODE_BASIC);
    return (v === MODE_BASIC ||
        v === MODE_EMAIL ||
        v === MODE_WORK_CHAT ||
        v === MODE_STUDENT_NOTES ||
        v === MODE_TASKS)
        ? v
        : MODE_BASIC;
}
function setStatus(msg) {
    $status.textContent = msg;
}
function escapeHtml(s) {
    return s.replace(/[&<>"']/g, (c) => {
        const map = {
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
function renderPreview(md) {
    const lines = (md || "").split("\n");
    const out = [];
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
function setBusy(busy) {
    isBeautifying = busy;
    $beautify.disabled = busy || !$input.value.trim();
    $clear.disabled = busy;
    $copy.disabled = busy || !lastMarkdown.trim();
    $save.disabled = busy || !lastMarkdown.trim();
    $beautify.textContent = busy ? "Beautifying..." : "Beautify";
}
function updateCountsAndButtons() {
    const n = $input.value.length;
    $inCount.textContent = `${n.toLocaleString()} chars`;
    setBusy(isBeautifying); // recompute disabled state based on current text/output
}
async function beautify() {
    const text = $input.value;
    if (!text.trim() || isBeautifying)
        return;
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
        if (!res.ok)
            throw new Error(`Beautify failed (${res.status})`);
        const data = await res.json();
        lastMarkdown = data.markdown ?? "";
        $output.innerHTML = lastMarkdown.trim()
            ? renderPreview(lastMarkdown)
            : `<div class="muted">No output.</div>`;
        setStatus("Done");
    }
    catch (e) {
        setStatus(String(e?.message ?? e));
    }
    finally {
        setBusy(false);
    }
}
function clearAll() {
    if (isBeautifying)
        return;
    $input.value = "";
    lastMarkdown = "";
    $output.innerHTML = `<div class="muted">Beautified markdown will appear here.</div>`;
    setStatus("Cleared");
    updateCountsAndButtons();
}
async function copyMarkdown() {
    if (!lastMarkdown.trim())
        return;
    try {
        await navigator.clipboard.writeText(lastMarkdown);
        setStatus("Copied markdown to clipboard");
    }
    catch {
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
    if (!lastMarkdown.trim() || isBeautifying)
        return;
    setStatus("Downloading DOCX+PDF ZIP ...");
    $save.disabled = true;
    try {
        const res = await fetch(`${API_BASE}/api/export`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ markdown: lastMarkdown })
        });
        if (!res.ok)
            throw new Error(`Export failed (${res.status})`);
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
    }
    catch (e) {
        setStatus(String(e?.message ?? e));
    }
    finally {
        updateCountsAndButtons();
    }
}
// Wire up events
$beautify.addEventListener("click", () => void beautify());
$clear.addEventListener("click", () => clearAll());
$copy.addEventListener("click", () => void copyMarkdown());
$save.addEventListener("click", () => void saveZip());
$input.addEventListener("input", updateCountsAndButtons);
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
// Initial state
updateCountsAndButtons();
setStatus("Ready");
// Load selection if present
loadSelectedTextFromContextMenu().catch((e) => {
    console.error("Failed to load selected text:", e);
});
