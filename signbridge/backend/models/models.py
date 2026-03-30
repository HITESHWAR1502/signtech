from typing import Optional, List, Any
from datetime import datetime
from pydantic import BaseModel, Field

class SessionConfig(BaseModel):
    platform: str
    room_url: Optional[str] = None
    languages: List[str] = ["en"]

class Participant(BaseModel):
    user_id: str
    role: str = "participant"
    lang_pref: str = "en"

class SessionOut(BaseModel):
    id: str
    platform: str
    created_at: datetime
    room_url: Optional[str]
    languages: List[str]

class CaptionEvent(BaseModel):
    session_id: str
    user_id: str
    source: str
    lang: str
    text: str
    confidence: float
    timestamp: int

class SignEvent(BaseModel):
    session_id: str
    user_id: str
    gloss: str
    text: str
    confidence: float
    timestamp: int

class TTSEvent(BaseModel):
    session_id: str
    audio_url: str
    text: str
    voice: str
