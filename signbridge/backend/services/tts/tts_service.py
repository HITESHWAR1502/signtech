import asyncio

class MockTTSService:
    def __init__(self):
        pass

    async def synthesize_speech(self, text: str, lang: str = "en", voice: str = "male") -> str:
        """
        Mock Coqui TTS inference.
        Returns a mock URL to a synthetic audio chunk.
        """
        await asyncio.sleep(0.3)  # Simulate 300ms synthesis time
        # In a real scenario, this returns a CDN URL or base64 audio
        mock_audio_url = f"http://localhost:8000/static/mock_audio_{lang}_{voice}.mp3"
        return mock_audio_url

tts_service = MockTTSService()
