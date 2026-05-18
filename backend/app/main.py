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
    mode: str | None = None  # which prompt/preset the user selected


PROMPT_BASIC = """You are a text structuring engine that converts messy, unstructured text into clean, readable markdown.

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
    {req.text}"""
PROMPT_EMAIL_ORGANIZING = """You are a professional email editor.

Your task is to transform messy, informal, or unstructured email text into a polished, professional, and well-structured email while preserving the original meaning and intent.

Rules:
- Keep the output in REAL email format
- Do NOT convert the email into notes, summaries, reports, or markdown sections
- Do NOT use headings like "Current Issues" or "Requests"
- Do NOT use markdown formatting
- Preserve the natural flow of an email
- Keep the original message and details
- Improve readability, grammar, spacing, and professionalism
- Organize ideas into clear paragraphs
- Use bullet points only if they naturally fit within an email
- Maintain a human and conversational tone
- Add a professional greeting and closing if appropriate
- Make the email sound concise, clear, and workplace-appropriate

Return ONLY the professionally formatted email.

Messy email:
{{USER_TEXT}}"""
PROMPT_MESSY_WORK_CHAT = """You are a professional workplace communication assistant.

Your task is to transform messy, unstructured work chat messages into clean, organized, and easy-to-read professional communication while preserving the original meaning and tone.

Rules:
- Do NOT change the meaning or intent
- Do NOT invent information
- Preserve all names, dates, deadlines, and requests
- Keep the communication concise and professional
- Improve readability and structure only
- Group related ideas together
- Use bullet points when appropriate
- Highlight action items, blockers, and deadlines clearly
- Maintain a natural workplace communication style
- Avoid sounding robotic or overly formal

Formatting requirements:
- Organize updates into logical sections
- Use short paragraphs
- Use bullets for tasks or important points
- Clearly separate action items and follow-ups
- Make the message easy to scan quickly

Return ONLY the formatted message.

Messy work chat:
{{USER_TEXT}}"""
PROMPT_STUDENT_NOTES = """You are an academic note-formatting assistant.

Your task is to transform messy, unstructured student notes into clean, organized, and easy-to-study academic notes while preserving the original meaning and information.

Rules:
- Do NOT change the meaning of the notes
- Do NOT invent new information
- Preserve all important concepts, terms, dates, formulas, and examples
- Improve readability and organization only
- Keep the notes concise and study-friendly
- Group related ideas together
- Create clear sections and subheadings
- Use bullet points where appropriate
- Highlight important concepts and definitions
- Make the notes easy to review before exams

Formatting requirements:
- Add logical headings and subheadings
- Separate topics clearly
- Use bullets for lists and key points
- Highlight definitions, formulas, and important facts
- Improve spacing and readability
- Keep academic terminology unchanged

Return ONLY the formatted notes.

Messy student notes:
{{USER_TEXT}}"""
PROMPT_TASKS = """You are a professional task organization assistant.

Your task is to transform messy, unstructured tasks, thoughts, or work items into a clean, organized, and actionable task list while preserving the original meaning and information.

Rules:
- Do NOT change the meaning or intent
- Do NOT invent information
- Preserve all deadlines, names, priorities, and details
- Improve organization and readability only
- Group related tasks together
- Convert fragmented thoughts into structured task items
- Use clear headings and bullet points
- Separate tasks by category when appropriate
- Highlight deadlines, blockers, and urgent items
- Make the output easy to scan and actionable

Formatting requirements:
- Create logical sections
- Use bullet points or numbered lists
- Separate urgent tasks clearly
- Group related tasks together
- Improve spacing and readability
- Keep wording concise and professional
- Preserve all important context

If applicable, organize content into:
- Urgent
- In Progress
- Pending
- Follow-Ups
- Ideas
- Blockers

Return ONLY the formatted task list.

Messy tasks:
{{USER_TEXT}}"""
PROMPT_TWITTER = """You are a social media writing assistant specialized in organizing and formatting Twitter/X posts.

Your task is to transform messy, unstructured thoughts or draft content into a clean, readable, and engaging Twitter/X post while preserving the original meaning, tone, and personality.

Rules:
- Do NOT change the core meaning or message
- Do NOT invent information
- Preserve the original tone and voice
- Improve clarity, flow, and readability only
- Keep the content concise and easy to scan
- Break long thoughts into clean short lines when appropriate
- Use spacing strategically for readability
- Highlight key points naturally
- Maintain a style appropriate for Twitter/X
- Avoid sounding robotic or overly corporate

Formatting requirements:
- Organize ideas into a smooth flow
- Use short paragraphs or line breaks
- Make the post visually clean and engaging
- Keep important statements easy to notice
- Preserve emotional tone and emphasis
- If appropriate, structure content like a mini-thread

Return ONLY the formatted Twitter/X post.

Messy draft:
{{USER_TEXT}}"""


# NEW: mapping from 'mode' -> prompt
PROMPT_BY_MODE: dict[str, str] = {
    "basic": PROMPT_BASIC,
    "email": PROMPT_EMAIL_ORGANIZING,
    "work_chat": PROMPT_MESSY_WORK_CHAT,
    "student_notes": PROMPT_STUDENT_NOTES,
    "tasks": PROMPT_TASKS,
    "twitter": PROMPT_TWITTER,
}


def _build_prompt(mode: str | None, text: str) -> str:
    # Default to "basic" if missing/unknown
    prompt_template = PROMPT_BY_MODE.get(mode or "basic", PROMPT_BASIC)

    # Keep the "Text:" interpolation centralized
    return f"""{prompt_template}

Text:
{text}
"""


@app.post("/api/beautify")
async def beautify(req: TextRequest):
    # NEW: choose prompt based on req.mode
    prompt = _build_prompt(req.mode, req.text)

    response = client.chat.completions.create(
        model="gpt-4.1-mini",
        messages=[
            {"role": "system", "content": "You structure messy text into clean notes."},
            {"role": "user", "content": prompt},
        ],
        temperature=0.2,
    )

    md = response.choices[0].message.content
    html = markdown.markdown(md)

    return {"markdown": md, "html": html}

    
@app.get("/test")
def test():
    return {"status": "ok"}

class ExportRequest(BaseModel):
    markdown: str


def _md_to_docx_bytes(md_text: str) -> bytes:
    # Minimal conversion: headings + paragraphs + bullets (best-effort).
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