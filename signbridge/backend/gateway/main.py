import asyncio
from fastapi import FastAPI, Depends, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
import socketio

app = FastAPI(title="SignBridge API Gateway", version="1.0.0")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Socket.IO setup
sio = socketio.AsyncServer(async_mode='asgi', cors_allowed_origins='*')
sio_app = socketio.ASGIApp(sio, app)

# Import services
from services.slr.slr_service import slr_service
from services.tts.tts_service import tts_service
import time

@app.get("/health")
async def health_check():
    return {"status": "ok", "version": "1.0.0"}

@app.post("/api/v1/sessions")
async def create_session(platform: str):
    # Mocking session creation for Phase 1 MVP
    session_id = "mock-uuid-for-testing"
    return {"id": session_id, "platform": platform, "status": "created"}

# --- WebSocket Events ---
@sio.event
async def connect(sid, environ, auth):
    print(f"Client connected: {sid}")

@sio.event
async def disconnect(sid):
    print(f"Client disconnected: {sid}")

@sio.event
async def join_session(sid, data):
    session_id = data.get("session_id")
    sio.enter_room(sid, session_id)
    print(f"{sid} joined session: {session_id}")

@sio.event
async def caption_event(sid, data):
    # Relay caption to the room
    session_id = data.get("session_id")
    if session_id:
        await sio.emit("caption_event", data, room=session_id, skip_sid=sid)

@sio.event
async def slr_landmarks(sid, data):
    session_id = data.get("session_id")
    landmarks = data.get("landmarks", [])
    if session_id and landmarks:
        # Process via Mock GNN
        result = await slr_service.predict_gesture(landmarks)
        if result and result.get("sentence"):
            # Emit natural language sentence as a sign_event
            event_data = {
                "session_id": session_id,
                "user_id": data.get("user_id", "Signer"),
                "gloss": result["token"],
                "text": result["sentence"],
                "confidence": result["confidence"],
                "timestamp": int(time.time() * 1000)
            }
            # Wait, the frontend might listen to both caption_event and sign_event
            # Let's emit it as caption_event to reuse the UI panel for Phase 2
            caption_data = {
                "session_id": session_id,
                "user_id": event_data["user_id"] + " (Sign)",
                "text": event_data["text"],
                "confidence": event_data["confidence"]
            }
            await sio.emit("caption_event", caption_data, room=session_id)

@sio.event
async def tts_request(sid, data):
    session_id = data.get("session_id")
    text = data.get("text")
    if session_id and text:
        audio_url = await tts_service.synthesize_speech(text, lang=data.get("lang", "en"))
        await sio.emit("tts_event", {
            "session_id": session_id,
            "text": text,
            "audio_url": audio_url,
            "voice": "mock-voice"
        }, room=session_id)

app.mount("/ws", sio_app)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
