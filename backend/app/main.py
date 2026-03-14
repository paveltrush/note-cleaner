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
    allow_origins=["*"],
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
    Convert the following messy text into structured markdown.


    Rules:
    - Do not rewrite words
    - Keep original meaning
    - Use headings
    - Use bullet lists
    - Highlight deadlines

    Text:
    {req.text}
    """

    response = client.chat.completions.create(
        model="gpt-4.1-mini",
        messages=[{"role": "user", "content": prompt}]
    )

    md = response.choices[0].message.content
    html = markdown.markdown(md)

    return {
        "markdown": md,
        "html": html
    }