import asyncio
import random

class MockSLRService:
    def __init__(self):
        self.gloss_buffer = []
        self.vocab = ["HELLO", "MY", "NAME", "USER", "HOW", "ARE", "YOU"]
        self.translations = {
            "HELLO MY NAME USER": "Hello, my name is user.",
            "HOW ARE YOU": "How are you doing today?",
        }

    async def predict_gesture(self, landmarks_batch) -> dict:
        """
        Mock GNN inference. Takes 30-frame landmark batches and outputs a gloss token.
        """
        await asyncio.sleep(0.1)  # Simulate 100ms inference time
        
        # Randomly "detect" a gloss token 20% of the time to simulate gestures
        if random.random() < 0.2:
            token = random.choice(self.vocab)
            self.gloss_buffer.append(token)
            
            # Sentence boundary mock
            if len(self.gloss_buffer) >= 4:
                sequence = " ".join(self.gloss_buffer)
                self.gloss_buffer.clear()
                
                # Mock mT5 translation
                text = self.translations.get(sequence, f"Simulated text for: {sequence}")
                
                return {
                    "token": token,
                    "sentence": text,
                    "confidence": round(random.uniform(0.7, 0.99), 2)
                }
            
            return {
                "token": token,
                "sentence": None,
                "confidence": round(random.uniform(0.7, 0.99), 2)
            }
        return None

slr_service = MockSLRService()
