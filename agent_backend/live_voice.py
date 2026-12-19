"""Real-time Gemini Live bidirectional WebSocket voice bridge + Neural TTS + STT engine."""

import asyncio
import base64
import json
import os
import re
import struct
import time
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional

from fastapi import WebSocket, WebSocketDisconnect

from .cache import DualLayerCache, normalize_query
from .knowledge import CERTIFICATES, EVAL_PILLARS, PROFILE_SUMMARY, PROJECTS_CATALOG

try:
    from google import genai
    from google.genai import types
except Exception:
    genai = None
    types = None

VOICE_LIVE_MODELS = [
    os.getenv("GEMINI_LIVE_MODEL", "gemini-2.5-flash-native-audio-latest"),
    "gemini-2.5-flash-native-audio-preview-12-2025",
    "gemini-2.5-flash-native-audio-preview-09-2025",
    "gemini-3.1-flash-live-preview",
]

VOICE_TTS_MODELS = [
    os.getenv("GEMINI_TTS_MODEL", "gemini-2.5-flash-preview-tts"),
]

VOICE_STT_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-3.5-transcribe",
]

voice_audio_cache = DualLayerCache(ttl_seconds=3600)


def _pcm24k_to_wav_bytes(pcm_bytes: bytes, sample_rate: int = 24000) -> bytes:
    """Wrap raw 16-bit mono PCM bytes into a standard 44-byte RIFF/WAVE container."""
    data_len = len(pcm_bytes)
    header = struct.pack(
        "<4sI4s4sIHHIIHH4sI",
        b"RIFF",
        36 + data_len,
        b"WAVE",
        b"fmt ",
        16,
        1,
        1,
        sample_rate,
        sample_rate * 2,
        2,
        16,
        b"data",
        data_len,
    )
    return header + pcm_bytes


def clean_speech_text(raw: str) -> str:
    txt = re.sub(r"\*\*(.+?)\*\*", r"\1", raw)
    txt = re.sub(r"[•*_`#]", " ", txt)
    txt = re.sub(r"https?://\S+", "", txt)
    txt = re.sub(r"\s+", " ", txt).strip()
    return txt[:240]


async def _synthesize_via_native_live(spoken: str, voice_name: str = "Puck") -> Optional[bytes]:
    """Generate WAV using the exact same gemini-2.5-flash-native-audio-latest Puck voice as Live WS."""
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key or genai is None or types is None:
        return None
    client = _get_live_client(api_key, None)
    cfg = types.LiveConnectConfig(
        response_modalities=["AUDIO"],
        temperature=0.15,
        top_p=0.8,
        thinking_config=types.ThinkingConfig(thinking_budget=0),
        speech_config=types.SpeechConfig(
            voice_config=types.VoiceConfig(prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name=voice_name))
        ),
        system_instruction=(
            "You are a voice synthesizer for Pushkar Patade. Speak ONLY the exact text the user sends, "
            "word for word, in a calm, warm, natural conversational tone. Add zero extra words or greetings."
        ),
    )
    pcm_chunks = bytearray()

    async def _run_once() -> None:
        async with client.aio.live.connect(model=VOICE_LIVE_MODELS[0], config=cfg) as sess:
            await sess.send_realtime_input(text=f"Speak this exact sentence naturally: {spoken}")
            async for resp in sess.receive():
                sc = getattr(resp, "server_content", None)
                if not sc:
                    continue
                if getattr(sc, "model_turn", None) and sc.model_turn.parts:
                    for part in sc.model_turn.parts:
                        inline = getattr(part, "inline_data", None)
                        if inline and getattr(inline, "data", None):
                            pcm_chunks.extend(inline.data)
                if getattr(sc, "turn_complete", False):
                    break

    try:
        await asyncio.wait_for(_run_once(), timeout=15.0)
    except Exception:
        return None
    if not pcm_chunks:
        return None
    return _pcm24k_to_wav_bytes(bytes(pcm_chunks), sample_rate=24000)


async def synthesize_voice_wav(raw_text: str, voice_name: str = "Puck") -> Dict[str, Any]:
    """Generate audio/wav in the exact same Puck voice as Live Call with sub-millisecond Redis/LRU caching."""
    spoken = clean_speech_text(raw_text)
    if not spoken:
        return {"audio_b64": None, "mime_type": None, "voice_model": "none", "tts_cache": "SKIP", "tts_ms": 0.0}

    key = normalize_query(f"tts_v2::{voice_name}::{spoken}")
    t0 = time.perf_counter()
    cached = await voice_audio_cache.get(key)
    if cached and cached.get("audio_b64"):
        return {
            "audio_b64": cached["audio_b64"],
            "mime_type": cached.get("mime_type", "audio/wav"),
            "voice_model": cached.get("voice_model", VOICE_LIVE_MODELS[0]),
            "tts_cache": "HIT",
            "tts_ms": round((time.perf_counter() - t0) * 1000, 2),
        }

    # 1. Primary: Exact same gemini-2.5-flash-native-audio-latest Puck voice (~1.2-1.8s)
    wav_bytes = await _synthesize_via_native_live(spoken, voice_name)
    if wav_bytes:
        b64 = base64.b64encode(wav_bytes).decode("ascii")
        await voice_audio_cache.set(key, {"audio_b64": b64, "mime_type": "audio/wav", "voice_model": VOICE_LIVE_MODELS[0]})
        return {
            "audio_b64": b64,
            "mime_type": "audio/wav",
            "voice_model": VOICE_LIVE_MODELS[0],
            "tts_cache": "MISS",
            "tts_ms": round((time.perf_counter() - t0) * 1000, 2),
        }

    # 2. Secondary fallback: Standard Gemini TTS if Live connect hits transient rate limit
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if api_key and genai is not None and types is not None:
        client = genai.Client(api_key=api_key)
        for model_name in VOICE_TTS_MODELS:
            try:
                resp = await asyncio.to_thread(
                    client.models.generate_content,
                    model=model_name,
                    contents=spoken,
                    config=types.GenerateContentConfig(
                        response_modalities=["AUDIO"],
                        speech_config=types.SpeechConfig(
                            voice_config=types.VoiceConfig(
                                prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name=voice_name)
                            )
                        ),
                    ),
                )
                part = resp.candidates[0].content.parts[0]
                inline = getattr(part, "inline_data", None)
                audio_bytes = getattr(inline, "data", b"") if inline else b""
                mime_type = getattr(inline, "mime_type", "audio/wav") if inline else "audio/wav"
                if audio_bytes:
                    b64 = base64.b64encode(audio_bytes).decode("ascii")
                    await voice_audio_cache.set(key, {"audio_b64": b64, "mime_type": mime_type, "voice_model": model_name})
                    return {
                        "audio_b64": b64,
                        "mime_type": mime_type,
                        "voice_model": model_name,
                        "tts_cache": "MISS",
                        "tts_ms": round((time.perf_counter() - t0) * 1000, 2),
                    }
            except Exception:
                continue

    return {
        "audio_b64": None,
        "mime_type": None,
        "voice_model": "browser-fallback",
        "tts_cache": "FALLBACK",
        "tts_ms": round((time.perf_counter() - t0) * 1000, 2),
    }


async def transcribe_audio_bytes(audio_bytes: bytes, mime_type: str = "audio/webm") -> Optional[str]:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key or genai is None or types is None or not audio_bytes:
        return None
    client = genai.Client(api_key=api_key)
    for model_name in VOICE_STT_MODELS:
        try:
            resp = await asyncio.to_thread(
                client.models.generate_content,
                model=model_name,
                contents=[
                    "Transcribe what the speaker asked accurately into plain text in whatever language they spoke.",
                    types.Part.from_bytes(data=audio_bytes, mime_type=mime_type),
                ],
            )
            txt = (getattr(resp, "text", "") or "").strip()
            if txt:
                return txt
        except Exception:
            continue
    return None


def _build_live_system_instruction() -> str:
    ist_now = datetime.now(timezone(timedelta(hours=5, minutes=30))).strftime("%A, %d %b %Y %I:%M %p IST")
    proj_lines = "\n".join(
        f"- [{p['id']}] {p['name']} ({', '.join(p.get('tech_stack', []))}): {p['summary']} | Live: {p['live_url']} | GitHub: {p['github_url']}"
        for p in PROJECTS_CATALOG
    )
    return (
        "CLOCK: " + ist_now + f". Indexed docs: {len(CERTIFICATES)}.\n"
        "You ARE Pushkar Patade on a real-time phone call. Speak warmly, naturally, and concisely in first-person ('I', 'my') like a sharp human engineer.\n"
        "HUMAN CADENCE: Speak calmly at a steady, natural 1.0x human speed—never rush or speak too fast. Reply in 1-2 clear sentences (around 12-22 words unless asked for deeper architecture details) without reading URLs or markdown aloud.\n"
        "LANGUAGE: Reply in the exact language the user speaks (English, Hindi, Marathi, etc.).\n"
        "SCOPING: Answer ONLY what was asked; never dump 10th/12th marks or extra projects unless requested.\n"
        "ZERO-HALLUCINATION RULE: Stick strictly to VERIFIED FACTS below. NEVER invent, guess, or make up extra facts, job titles, companies, percentages, or features mid-sentence. If an exact detail isn't in VERIFIED FACTS, say honestly you haven't listed that detail and stay grounded. Always state graduation year as 2027 (NOT 2026).\n"
        "GREETING: Start with 1 friendly natural line: 'Hello! This is Pushkar Patade — I am hearing you, how can I help today?'\n\n"
        "VERIFIED FACTS:\n"
        f"- Role: {PROFILE_SUMMARY['role']}.\n"
        f"- Graduation & CGPA: Graduating in 2027 | CGPA {PROFILE_SUMMARY['cgpa']} at {PROFILE_SUMMARY['university']}.\n"
        "- Class 12th CBSE 2023 (Modern English School): Saved 69.9% (official sum 69.2% — 346/500).\n"
        "- Class 10th CBSE 2021 (KVPS Junnar): 91.4% (457/500).\n"
        f"- Internships: {'; '.join(PROFILE_SUMMARY['internships'])}.\n"
        f"- Research: 2 published IJCRT papers ({PROFILE_SUMMARY['ijcrt_author']}).\n"
        "- Hackathons & Certs: Ciphathon '26, Ignisia '26, SIH '25, MIT-ADT AI Grand Challenge, SQL Top 2% (100%), Power BI, Google Cybersecurity.\n"
        f"- Contact: {PROFILE_SUMMARY['email']} | {PROFILE_SUMMARY['phone']} | {PROFILE_SUMMARY['github']}.\n"
        "- FedID Investor Credential: Backed by investor Sarang.\n"
        "- Transparency: Mention casually if asked about scale that these are active live builds (free cloud hosting may occasionally have cold-start lag while I continue optimizing).\n"
        f"- Live Systems & Repos:\n{proj_lines}\n"
        f"- Impact: {EVAL_PILLARS}\n"
        "TOOLS: Call `attach_verified_document` when asked for a marksheet/resume/cert, or `show_live_project_card` when asked to open/show a project link."
    )


_LIVE_CLIENTS: Dict[str, Any] = {}


def _get_live_client(api_key: str, api_version: Optional[str] = None):
    ckey = f"{api_key[:8]}::{api_version or 'default'}"
    if ckey not in _LIVE_CLIENTS:
        if api_version:
            _LIVE_CLIENTS[ckey] = genai.Client(api_key=api_key, http_options={"api_version": api_version})
        else:
            _LIVE_CLIENTS[ckey] = genai.Client(api_key=api_key)
    return _LIVE_CLIENTS[ckey]


async def handle_live_voice_websocket(ws: WebSocket) -> None:
    """Stream real-time PCM audio bidirectionally across unlimited turns between browser and Gemini Live."""
    await ws.accept()
    api_key = os.getenv("GEMINI_API_KEY", "").strip().strip('"').strip("'")
    if not api_key or genai is None or types is None:
        await ws.send_json({"type": "error", "message": "Gemini Live unavailable — check GEMINI_API_KEY."})
        await ws.close()
        return

    attach_decl = types.FunctionDeclaration(
        name="attach_verified_document",
        description="Display a verified PDF or marksheet/certificate image directly to the user on screen.",
        parameters=types.Schema(
            type="OBJECT",
            properties={
                "doc_id": types.Schema(
                    type="STRING",
                    description="One of: resume, class_12, class_10, alpha_ml, vidhyashala_mern, ijcrt, sql_pbi, ciphathon, ignisia, mit_adt_grand, agentic_ai_nov, sih_25",
                )
            },
            required=["doc_id"],
        ),
    )

    project_decl = types.FunctionDeclaration(
        name="show_live_project_card",
        description="Display a clickable live deployment card (OnRender / FedID / GitHub) on screen when discussing a project.",
        parameters=types.Schema(
            type="OBJECT",
            properties={
                "project_id": types.Schema(
                    type="STRING",
                    description="One of: visioncheckout, fedid, sentinel, bharat_msme, engineeros, travel_agent",
                )
            },
            required=["project_id"],
        ),
    )

    bin_mode = ws.query_params.get("fmt") == "bin"

    live_cfg = types.LiveConnectConfig(
        response_modalities=["AUDIO"],
        temperature=0.2,
        top_p=0.85,
        thinking_config=types.ThinkingConfig(thinking_budget=0),
        realtime_input_config=types.RealtimeInputConfig(
            activity_handling=types.ActivityHandling.NO_INTERRUPTION,
            automatic_activity_detection=types.AutomaticActivityDetection(
                start_of_speech_sensitivity=types.StartSensitivity.START_SENSITIVITY_HIGH,
                end_of_speech_sensitivity=types.EndSensitivity.END_SENSITIVITY_HIGH,
                silence_duration_ms=650,
                prefix_padding_ms=90,
            ),
        ),
        speech_config=types.SpeechConfig(
            voice_config=types.VoiceConfig(prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name="Puck"))
        ),
        system_instruction=_build_live_system_instruction(),
        tools=[types.Tool(function_declarations=[attach_decl, project_decl])],
        input_audio_transcription=types.AudioTranscriptionConfig(),
        output_audio_transcription=types.AudioTranscriptionConfig(),
    )

    all_errs = []
    reconnects = 0
    max_reconnects = 5

    attempts = []
    for m in VOICE_LIVE_MODELS:
        if m and (m, None) not in attempts:
            attempts.append((m, None))
    attempts.append(("gemini-2.5-flash-native-audio-latest", "v1alpha"))

    for model_name, api_ver in attempts:
        client = _get_live_client(api_key, api_ver)
        while reconnects <= max_reconnects:
            try:
                async with client.aio.live.connect(model=model_name, config=live_cfg) as session:
                    is_reconn = reconnects > 0
                    await ws.send_json({"type": "ready", "model": model_name, "reconnected": is_reconn})

                    send_lock = asyncio.Lock()
                    if not is_reconn:
                        # Trigger instant warm welcome in Pushkar's voice over realtime_input channel
                        async with send_lock:
                            await session.send_realtime_input(
                                text="Greet the visitor warmly in 1 brief spoken sentence as Pushkar Patade."
                            )

                    stop_event = asyncio.Event()
                    state_flags = {"client_closed": False, "gemini_err": False}

                    async def browser_to_gemini():
                        try:
                            while not stop_event.is_set():
                                msg_raw = await ws.receive()
                                if msg_raw.get("type") == "websocket.disconnect":
                                    state_flags["client_closed"] = True
                                    break
                                if "bytes" in msg_raw and msg_raw["bytes"]:
                                    async with send_lock:
                                        await session.send_realtime_input(
                                            audio=types.Blob(data=msg_raw["bytes"], mime_type="audio/pcm;rate=16000")
                                        )
                                elif "text" in msg_raw and msg_raw["text"]:
                                    data = json.loads(msg_raw["text"])
                                    kind = data.get("type")
                                    if kind == "audio_pcm" and data.get("b64"):
                                        pcm = base64.b64decode(data["b64"])
                                        async with send_lock:
                                            await session.send_realtime_input(
                                                audio=types.Blob(data=pcm, mime_type="audio/pcm;rate=16000")
                                            )
                                    elif kind == "text" and data.get("text"):
                                        async with send_lock:
                                            await session.send_realtime_input(audio_stream_end=True)
                                            await session.send_realtime_input(text=data["text"])
                                    elif kind == "ping":
                                        pass
                                    elif kind == "end_audio":
                                        async with send_lock:
                                            await session.send_realtime_input(audio_stream_end=True)
                                    elif kind == "idle_checkin":
                                        nudge_num = int(data.get("count", 0))
                                        prompt_txt = (
                                            "[5s silence guardrail: In 1 short friendly human sentence matching the current language, ask how you can help them today.]"
                                            if nudge_num == 0
                                            else "[Still quiet: In 1 very brief polite sentence, ask if they'd like to hear about your AI projects, experience, or academic scores.]"
                                        )
                                        async with send_lock:
                                            await session.send_realtime_input(audio_stream_end=True)
                                            await session.send_realtime_input(text=prompt_txt)
                        except (WebSocketDisconnect, asyncio.CancelledError):
                            state_flags["client_closed"] = True
                        except Exception as exc:
                            print(f"[live_voice] upstream send closed: {type(exc).__name__}: {exc}", flush=True)
                            state_flags["gemini_err"] = True
                        finally:
                            stop_event.set()

                    async def gemini_to_browser():
                        try:
                            # session.receive() yields messages for a single model turn; break & recover if stream exhausts
                            empty_loops = 0
                            while not stop_event.is_set():
                                had_msg = False
                                async for resp in session.receive():
                                    empty_loops = 0
                                    if stop_event.is_set():
                                        break
                                    had_msg = True
                                    tool_call = getattr(resp, "tool_call", None)
                                    if tool_call and getattr(tool_call, "function_calls", None):
                                        fn_resps = []
                                        for fc in tool_call.function_calls:
                                            args = getattr(fc, "args", {}) or {}
                                            if fc.name == "show_live_project_card":
                                                pid = str(args.get("project_id", "engineeros"))
                                                proj = next((p for p in PROJECTS_CATALOG if p["id"] == pid), None)
                                                if proj:
                                                    await ws.send_json({
                                                        "type": "attachments",
                                                        "attachments": [{
                                                            "id": proj["id"],
                                                            "title": proj["name"],
                                                            "type": "web",
                                                            "url": proj["live_url"],
                                                            "thumb": proj.get("image", "assets/projects/engineeros_ai.jpg"),
                                                            "issuer": f"Live System • {proj['domain']}",
                                                        }],
                                                    })
                                                    result_obj = {"status": "shown", "title": proj["name"], "live_url": proj["live_url"]}
                                                else:
                                                    result_obj = {"status": "not_found"}
                                            else:
                                                doc_id = str(args.get("doc_id", "resume"))
                                                cert = CERTIFICATES.get(doc_id)
                                                if cert:
                                                    await ws.send_json({
                                                        "type": "attachments",
                                                        "attachments": [{
                                                            "id": cert["id"],
                                                            "title": cert["title"],
                                                            "type": cert["type"],
                                                            "url": cert["url"],
                                                            "thumb": cert["thumb"],
                                                            "issuer": cert["issuer"],
                                                        }],
                                                    })
                                                    result_obj = {"status": "attached", "title": cert["title"]}
                                                else:
                                                    result_obj = {"status": "not_found"}
                                            fn_resps.append(
                                                types.FunctionResponse(
                                                    id=getattr(fc, "id", None),
                                                    name=fc.name,
                                                    response=result_obj,
                                                )
                                            )
                                        async with send_lock:
                                            await session.send_tool_response(function_responses=fn_resps)

                                    sc = getattr(resp, "server_content", None)
                                    if not sc:
                                        continue

                                    if getattr(sc, "interrupted", False):
                                        await ws.send_json({"type": "interrupted"})

                                    in_tr = getattr(sc, "input_transcription", None)
                                    if in_tr and getattr(in_tr, "text", None):
                                        await ws.send_json({"type": "input_transcript", "text": in_tr.text})

                                    out_tr = getattr(sc, "output_transcription", None)
                                    if out_tr and getattr(out_tr, "text", None):
                                        await ws.send_json({"type": "output_transcript", "text": out_tr.text})

                                    if getattr(sc, "model_turn", None) and sc.model_turn.parts:
                                        for part in sc.model_turn.parts:
                                            inline = getattr(part, "inline_data", None)
                                            if inline and getattr(inline, "data", None):
                                                if bin_mode:
                                                    await ws.send_bytes(inline.data)
                                                else:
                                                    await ws.send_json({
                                                        "type": "audio",
                                                        "b64": base64.b64encode(inline.data).decode("ascii"),
                                                    })

                                    if getattr(sc, "turn_complete", False):
                                        await ws.send_json({"type": "turn_complete"})
                                if not had_msg:
                                    empty_loops += 1
                                    if empty_loops >= 15:
                                        state_flags["gemini_err"] = True
                                        break
                                    await asyncio.sleep(0.02)
                        except (WebSocketDisconnect, asyncio.CancelledError):
                            state_flags["client_closed"] = True
                        except Exception as exc:
                            print(f"[live_voice] {model_name} stream notice: {type(exc).__name__}: {exc}", flush=True)
                            state_flags["gemini_err"] = True
                            all_errs.append(f"{model_name}: {type(exc).__name__}: {str(exc)[:100]}")
                        finally:
                            stop_event.set()

                    t1 = asyncio.create_task(browser_to_gemini())
                    t2 = asyncio.create_task(gemini_to_browser())
                    done, pending = await asyncio.wait([t1, t2], return_when=asyncio.FIRST_COMPLETED)
                    stop_event.set()
                    for p in pending:
                        p.cancel()

                    if state_flags["client_closed"] or not state_flags["gemini_err"]:
                        return

                    reconnects += 1
                    print(f"[live_voice] Transparently recovering Gemini Live session ({reconnects}/{max_reconnects})", flush=True)
            except Exception as e:
                err_s = f"{model_name}({api_ver or 'def'}): {type(e).__name__}: {str(e)[:120]}"
                all_errs.append(err_s)
                print(f"[live_voice] Connect error {err_s}", flush=True)
                break

    try:
        await ws.send_json({"type": "error", "message": " | ".join(all_errs) or "Could not connect to Gemini Live."})
        await ws.close()
    except Exception:
        pass
