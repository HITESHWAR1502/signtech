import asyncio
import base64

class MockWhisperSTTService:
    def __init__(self):
        self.is_running = True

    async def process_audio_chunk(self, chunk_base64: str, lang="en") -> str:
        """
        Mock implementation of STT service.
        In production, this would decode PCM and pass to OpenAI Whisper API.
        """
        await asyncio.sleep(0.5) # Simulate latency
        # Simply return a mock string depending on chunk length or just generic
        return "Simulated transcription from whisper service."

stt_service = MockWhisperSTTService()
