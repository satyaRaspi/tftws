import json
import os
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, EmailStr

load_dotenv()
BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
CONFIG_PATH = Path(os.getenv("SITE_CONFIG_PATH", DATA_DIR / "site_config.json"))
DB_PATH = Path(os.getenv("DATABASE_PATH", DATA_DIR / "leads.db"))
FRONTEND_DIST = BASE_DIR.parent / "frontend" / "dist"
VERSION_PATH = BASE_DIR.parent / "VERSION"

app = FastAPI(title="Truflux Configurable Website")
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "*").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Lead(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = ""
    linkedin: Optional[str] = ""
    industry: Optional[str] = ""
    jobTitle: Optional[str] = ""
    interest: Optional[str] = "Website enquiry"


def init_db():
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS leads (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                created_at TEXT NOT NULL,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                phone TEXT,
                linkedin TEXT,
                industry TEXT,
                job_title TEXT,
                interest TEXT
            )
            """
        )
        conn.commit()

@app.on_event("startup")
def startup():
    init_db()

@app.get("/api/health")
def health():
    version = VERSION_PATH.read_text(encoding="utf-8").strip() if VERSION_PATH.exists() else "unknown"
    return {"status": "ok", "service": "truflux-site", "version": version}

@app.get("/api/version")
def version():
    version = VERSION_PATH.read_text(encoding="utf-8").strip() if VERSION_PATH.exists() else "unknown"
    return {"service": "truflux-site", "version": version}

@app.get("/api/config")
def get_config():
    if not CONFIG_PATH.exists():
        raise HTTPException(status_code=404, detail="site_config.json not found")
    return json.loads(CONFIG_PATH.read_text(encoding="utf-8"))

@app.post("/api/leads")
def create_lead(lead: Lead):
    init_db()
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """
            INSERT INTO leads(created_at, name, email, phone, linkedin, industry, job_title, interest)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                datetime.now(timezone.utc).isoformat(), lead.name, lead.email, lead.phone,
                lead.linkedin, lead.industry, lead.jobTitle, lead.interest
            ),
        )
        conn.commit()
    return {"ok": True, "message": "Lead captured"}

@app.get("/api/leads")
def list_leads(admin_key: str):
    expected = os.getenv("ADMIN_KEY")
    if not expected or admin_key != expected:
        raise HTTPException(status_code=401, detail="Invalid admin key")
    with sqlite3.connect(DB_PATH) as conn:
        conn.row_factory = sqlite3.Row
        rows = conn.execute("SELECT * FROM leads ORDER BY id DESC LIMIT 500").fetchall()
    return [dict(row) for row in rows]

if FRONTEND_DIST.exists():
    app.mount("/", StaticFiles(directory=FRONTEND_DIST, html=True), name="frontend")
