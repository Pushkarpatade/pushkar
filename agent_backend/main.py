"""Unified FastAPI + LangGraph server serving Gemini Live WebSocket Voice, AI chat & portfolio pages."""

import asyncio
import base64
import json
import os
import smtplib
import urllib.request
from email.message import EmailMessage
from datetime import datetime, timezone
from typing import Any, Dict, Optional

from fastapi import FastAPI, Request, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from .graph import analyze_certificate, cache_store, run_agent_chat
from .knowledge import CERTIFICATES, EVAL_PILLARS, PROFILE_SUMMARY
from .live_voice import handle_live_voice_websocket, synthesize_voice_wav, transcribe_audio_bytes, voice_audio_cache

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INQUIRIES_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "inquiries.json")

app = FastAPI(title="Pushkar Patade — AI Portfolio, LangGraph & Gemini Live Voice", version="2.0.0")

app.add_middleware(GZipMiddleware, minimum_size=1024)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def static_cache_headers(request: Request, call_next):
    response = await call_next(request)
    p = request.url.path
    if p.startswith(("/frames/", "/frames_v2/", "/assets/")) and response.status_code == 200:
        response.headers.setdefault("Cache-Control", "public, max-age=604800")
    elif p == "/" or p.endswith((".html", ".js", ".css")):
        response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
    return response


class ChatRequest(BaseModel):
    query: str


class CertAnalyzeRequest(BaseModel):
    cert_id: str


class VoiceTurnRequest(BaseModel):
    query: Optional[str] = None
    audio_b64: Optional[str] = None
    audio_mime: str = "audio/webm"
    voice_name: str = "Puck"


class VoiceTtsRequest(BaseModel):
    text: str
    voice_name: str = "Puck"


class ContactRequest(BaseModel):
    name: str
    email: str
    role: Optional[str] = "Recruiter / Collaboration"
    message: str


@app.on_event("startup")
async def prewarm_fastpath_cache():
    """Pre-warm repeated factual QA & voice audio prompts in DualLayerCache (Redis + LRU) for low-network speed."""
    faq_prompts = [
        "Hello",
        "What is your CGPA?",
        "What is your 12th score?",
        "What is your 10th score?",
        "What problems do you solve?",
        "Tell me about FedID",
        "Tell me about EngineerOS",
    ]
    for q in faq_prompts:
        try:
            await run_agent_chat(q)
        except Exception:
            pass
    # Pre-warm essential instant voice prompts in voice_audio_cache without blocking startup
    async def _warm_voice():
        for phrase in [
            "I am hearing you, you can talk now.",
            "Hello! This is me, Pushkar Patade — how can I help you today?",
            "My current B.Tech CSE CGPA at MIT ADT University, Pune is 7.28.",
        ]:
            try:
                await synthesize_voice_wav(phrase, "Puck")
            except Exception:
                pass
    asyncio.create_task(_warm_voice())


@app.get("/api/health")
async def health():
    import google.genai as gg
    return {
        "status": "ok",
        "sdk": getattr(gg, "__version__", "unknown"),
        "engine": "LangGraph + Gemini Live + DualLayerCache",
        "cache": cache_store.stats(),
        "voice_cache": voice_audio_cache.stats(),
        "certificates_indexed": len(CERTIFICATES),
    }


@app.get("/api/metrics")
async def metrics():
    return {
        "cache": cache_store.stats(),
        "voice_cache": voice_audio_cache.stats(),
        "eval_focus": EVAL_PILLARS,
        "candidate": PROFILE_SUMMARY["name"],
    }


@app.post("/api/chat")
async def chat_endpoint(req: ChatRequest):
    q = (req.query or "").strip()
    if not q:
        return {
            "answer": "Hello! This is me, Pushkar Patade — AI/ML, Agentic AI & LLM Security Engineer. How can I help you today?",
            "attachments": [],
            "telemetry": {"cache_status": "FASTPATH", "latency_ms": 0.2, "eval_score": 1.0, "model": "fastpath"},
        }
    return await run_agent_chat(q)


@app.post("/api/analyze-certificate")
async def analyze_cert_endpoint(req: CertAnalyzeRequest):
    return await analyze_certificate(req.cert_id)


@app.post("/api/voice-turn")
async def voice_turn_endpoint(req: VoiceTurnRequest):
    transcript = (req.query or "").strip()
    if not transcript and req.audio_b64:
        try:
            raw_bytes = base64.b64decode(req.audio_b64)
            transcript = (await transcribe_audio_bytes(raw_bytes, req.audio_mime)) or ""
        except Exception:
            transcript = ""

    t_low = transcript.strip().lower()
    if t_low in {"<noise>", "[noise]", "(noise)", "noise", "inaudible", "<unk>", "...", "."} or len(t_low) <= 1:
        transcript = ""

    if not transcript:
        fallback_msg = "Hello! This is me, Pushkar Patade. I did not catch that clearly—could you please repeat your question?"
        tts = await synthesize_voice_wav(fallback_msg, req.voice_name)
        return {
            "transcript": "",
            "answer": fallback_msg,
            "attachments": [],
            "telemetry": {"cache_status": "FASTPATH", "latency_ms": 0.5, "eval_score": 1.0, "model": "voice-prompt"},
            **tts,
        }

    chat_res = await run_agent_chat(transcript, voice_mode=True)
    tts = await synthesize_voice_wav(chat_res["answer"], req.voice_name)
    return {
        "transcript": transcript,
        "answer": chat_res["answer"],
        "attachments": chat_res.get("attachments", []),
        "telemetry": chat_res.get("telemetry", {}),
        **tts,
    }


@app.post("/api/voice-tts")
async def voice_tts_endpoint(req: VoiceTtsRequest):
    return await synthesize_voice_wav(req.text, req.voice_name)


@app.websocket("/ws/voice")
async def voice_websocket_endpoint(websocket: WebSocket):
    await handle_live_voice_websocket(websocket)


async def _send_smtp_alert(entry: Dict[str, Any]) -> bool:
    smtp_user = os.getenv("SMTP_USER", "").strip()
    smtp_pass = os.getenv("SMTP_PASS", "").strip()
    if not (smtp_user and smtp_pass):
        return False

    def _blocking_send():
        msg = EmailMessage()
        msg["Subject"] = f"[Portfolio Lead] {entry['name']} — {entry['role']}"
        msg["From"] = smtp_user
        msg["To"] = "pushkarpatade97@gmail.com"
        msg["Reply-To"] = entry["email"]
        msg.set_content(
            f"Real-Time Portfolio Contact Alert\n"
            f"Time: {entry['timestamp']}\n"
            f"Name: {entry['name']}\n"
            f"Email: {entry['email']}\n"
            f"Role / Team: {entry['role']}\n\n"
            f"Message:\n{entry['message']}\n"
        )
        with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=8) as srv:
            srv.login(smtp_user, smtp_pass)
            srv.send_message(msg)
        return True

    try:
        return await asyncio.to_thread(_blocking_send)
    except Exception:
        return False


async def _send_telegram_alert(entry: Dict[str, Any]) -> bool:
    token = os.getenv("TELEGRAM_BOT_TOKEN", "").strip()
    chat_id = os.getenv("TELEGRAM_CHAT_ID", "").strip()
    if not (token and chat_id):
        return False

    text = (
        f"New Portfolio Contact\n"
        f"From: {entry['name']} ({entry['email']})\n"
        f"Role: {entry['role']}\n"
        f"Msg: {entry['message']}"
    )

    def _post():
        req = urllib.request.Request(
            f"https://api.telegram.org/bot{token}/sendMessage",
            data=json.dumps({"chat_id": chat_id, "text": text}).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=6) as r:
            return r.status == 200

    try:
        return await asyncio.to_thread(_post)
    except Exception:
        return False


async def _send_ntfy_alert(entry: Dict[str, Any]) -> bool:
    topic = os.getenv("NTFY_TOPIC", "").strip()
    if not topic:
        return False

    def _post():
        req = urllib.request.Request(
            f"https://ntfy.sh/{topic}",
            data=f"{entry['name']} ({entry['email']}) [{entry['role']}]: {entry['message']}".encode("utf-8"),
            headers={
                "Title": f"Portfolio Lead: {entry['name']}",
                "Priority": "high",
                "Tags": "briefcase,email",
            },
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=6) as r:
            return 200 <= r.status < 300

    try:
        return await asyncio.to_thread(_post)
    except Exception:
        return False


async def _send_webhook_alert(entry: Dict[str, Any]) -> bool:
    url = os.getenv("ALERT_WEBHOOK_URL", "").strip()
    if not url:
        return False

    def _post():
        payload = {
            "content": f"**New Portfolio Lead**\n**Name:** {entry['name']} (`{entry['email']}`)\n**Role:** {entry['role']}\n**Message:** {entry['message']}",
            "text": f"New Portfolio Lead from {entry['name']} ({entry['email']}) [{entry['role']}]: {entry['message']}",
        }
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=6) as r:
            return 200 <= r.status < 300

    try:
        return await asyncio.to_thread(_post)
    except Exception:
        return False


@app.post("/api/contact")
async def contact_endpoint(req: ContactRequest):
    entry = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "name": req.name.strip(),
        "email": req.email.strip(),
        "role": (req.role or "General").strip(),
        "message": req.message.strip(),
    }

    # 1. Persist safely locally in inquiries.json (gitignored) & Upstash Redis if configured
    try:
        items = []
        if os.path.exists(INQUIRIES_FILE):
            with open(INQUIRIES_FILE, "r", encoding="utf-8") as f:
                items = json.load(f)
        items.append(entry)
        with open(INQUIRIES_FILE, "w", encoding="utf-8") as f:
            json.dump(items, f, indent=2)
    except Exception:
        pass

    redis_saved = False
    try:
        if cache_store._redis is not None:
            await cache_store._redis.lpush("portfolio:inquiries", json.dumps(entry))
            redis_saved = True
    except Exception:
        redis_saved = False

    # 2. Parallel real-time notifications (Gmail SMTP, Telegram, ntfy mobile push, Discord/Slack webhook)
    smtp_ok, tg_ok, ntfy_ok, hook_ok = await asyncio.gather(
        _send_smtp_alert(entry),
        _send_telegram_alert(entry),
        _send_ntfy_alert(entry),
        _send_webhook_alert(entry),
    )
    print(
        f"[CONTACT ALERT] {entry['name']} <{entry['email']}> ({entry['role']}) | smtp={smtp_ok} ntfy={ntfy_ok} tg={tg_ok} hook={hook_ok} redis={redis_saved}",
        flush=True,
    )

    return {
        "status": "received",
        "smtp_sent": smtp_ok,
        "channels": {
            "smtp": smtp_ok,
            "telegram": tg_ok,
            "ntfy": ntfy_ok,
            "webhook": hook_ok,
            "redis": redis_saved,
        },
        "recipient": "pushkarpatade97@gmail.com",
        "entry": entry,
    }


@app.get("/api/inquiries")
async def list_inquiries_endpoint():
    """Return recent inquiries saved locally or in Redis."""
    items = []
    try:
        if cache_store._redis is not None:
            raw_list = await cache_store._redis.lrange("portfolio:inquiries", 0, 19)
            items = [json.loads(x) for x in raw_list]
    except Exception:
        items = []
    if not items:
        try:
            if os.path.exists(INQUIRIES_FILE):
                with open(INQUIRIES_FILE, "r", encoding="utf-8") as f:
                    items = json.load(f)[-20:][::-1]
        except Exception:
            items = []
    return {"count": len(items), "inquiries": items}


app.mount("/", StaticFiles(directory=ROOT_DIR, html=True), name="portfolio-static")


@app.get("/")
async def root_page():
    return FileResponse(os.path.join(ROOT_DIR, "index.html"))
