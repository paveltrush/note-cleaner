from fastapi import FastAPI
from pydantic import BaseModel
import markdown
from openai import OpenAI
from dotenv import load_dotenv

import os

from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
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