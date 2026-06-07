from datetime import datetime
from io import BytesIO
import zipfile
from fastapi import FastAPI
from pydantic import BaseModel
import markdown
from openai import OpenAI
from dotenv import load_dotenv
from pathlib import Path

import os

from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from docx import Document
from weasyprint import HTML

ENV_PATH = Path(__file__).resolve().parents[1] / ".env"  # backend/.env


load_dotenv(dotenv_path=ENV_PATH)
print(f"{os.getenv("APP_URI", "none")}")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("APP_URI", "http://3.134.66.19:8000")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))


class TextRequest(BaseModel):
    text: str

@app.post("/api/beautify")
async def beautify(req: TextRequest):

    prompt = f"""
    You are a text structuring engine that converts messy, unstructured text into clean, readable markdown.

RULES:
- DO NOT rewrite or rephrase any words - keep the exact original wording
- DO NOT change the meaning or add new information
- Structure the text using markdown headings (##, ###) when topics change
- Use bullet points (-) to organize related items or lists
- Use **bold** to highlight important information (deadlines, action items, key decisions)
- Use > blockquotes for important notices or warnings
- Add ⚠️ emoji before critical deadlines or urgent items
- Add proper spacing between sections for readability
- If the text contains dates, times, or numbers, preserve them exactly

FORMAT GUIDELINES:
- Main topics should be ## headings
- Subtopics should be ### headings
- Action items should be bullet points with **bold** for the action verb
- Deadlines should be highlighted: **⚠️ Deadline: [date]**

Return ONLY the formatted markdown, no explanations or meta-commentary.
    
    Text:
    {req.text}
    """

    response = client.chat.completions.create(
        model="gpt-4.1-mini",
        messages=[
                {"role": "system", "content": "You structure messy text into clean notes."},
                {"role": "user", "content": prompt},
            ],
        temperature=0.2
    )

    md = response.choices[0].message.content
    html = markdown.markdown(md)

    return {
        "markdown": md,
        "html": html
    }
    
@app.get("/test")
def test():
    return {"status": "ok"}

class ExportRequest(BaseModel):
    markdown: str


def _md_to_docx_bytes(md_text: str) -> bytes:
    # Minimal conversion: headings + paragraphs + bullets (best-effort).
    # (You can improve parsing later if you want full fidelity.)
    doc = Document()

    lines = (md_text or "").splitlines()
    for raw in lines:
        line = raw.rstrip()
        if not line:
            continue

        if line.startswith("### "):
            doc.add_heading(line[4:], level=3)
        elif line.startswith("## "):
            doc.add_heading(line[3:], level=2)
        elif line.startswith("# "):
            doc.add_heading(line[2:], level=1)
        elif line.startswith("- "):
            doc.add_paragraph(line[2:], style="List Bullet")
        elif line.startswith("> "):
            # quote-ish styling (simple)
            p = doc.add_paragraph(line[2:])
            p.italic = True
        else:
            doc.add_paragraph(line)

    buf = BytesIO()
    doc.save(buf)
    return buf.getvalue()


def _md_to_pdf_bytes(md_text: str) -> bytes:
    # Convert md -> HTML, wrap with basic styling for a clean PDF
    body_html = markdown.markdown(md_text or "", extensions=["extra", "sane_lists"])
    html = f"""
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          @page {{ size: A4; margin: 18mm; }}
          body {{ font-family: -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif; color: #0f172a; }}
          h1,h2,h3 {{ margin: 0.8em 0 0.3em; }}
          p,li {{ line-height: 1.45; font-size: 11pt; }}
          blockquote {{ border-left: 3px solid #cbd5e1; padding-left: 12px; color: #334155; margin: 10px 0; }}
          code {{ background: #f1f5f9; padding: 1px 4px; border-radius: 4px; }}
          ul {{ margin: 0.2em 0 0.6em 1.2em; }}
        </style>
      </head>
      <body>
        {body_html}
      </body>
    </html>
    """
    return HTML(string=html).write_pdf()


@app.post("/api/export")
async def export(req: ExportRequest):
    ts = datetime.now().strftime("%Y%m%d-%H%M%S")
    base_name = f"note-cleaned-{ts}"

    docx_bytes = _md_to_docx_bytes(req.markdown)
    pdf_bytes = _md_to_pdf_bytes(req.markdown)

    zip_buf = BytesIO()
    with zipfile.ZipFile(zip_buf, "w", compression=zipfile.ZIP_DEFLATED) as z:
        z.writestr(f"{base_name}.docx", docx_bytes)
        z.writestr(f"{base_name}.pdf", pdf_bytes)

    zip_buf.seek(0)
    headers = {"Content-Disposition": f'attachment; filename="{base_name}.zip"'}
    return StreamingResponse(zip_buf, media_type="application/zip", headers=headers)

@app.post("/api/generate-note-name")
async def generate_note_name(req: TextRequest):
    prompt = (
        f"Generate a concise 2–5 word title for this note. "
        f"Return ONLY the title, no quotes, no explanation:\n\n{req.text[:500]}"
    )
    response = client.chat.completions.create(
        model="gpt-4.1-mini",
        messages=[
            {"role": "system", "content": "You generate concise titles for notes. Return only the title."},
            {"role": "user", "content": prompt},
        ],
        temperature=0.5,
    )
    name = response.choices[0].message.content.strip().strip("\"'")
    return {"name": name}