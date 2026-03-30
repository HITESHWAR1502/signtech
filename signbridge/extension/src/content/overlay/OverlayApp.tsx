import React, { useState, useEffect } from 'react';
import { CaptionPanel } from './CaptionPanel';
import { ControlBar } from './ControlBar';
import { ConsentBanner } from './ConsentBanner';
import { AvatarPanel } from './AvatarPanel';
import { socket } from '../../ws/client';

export const OverlayApp: React.FC = () => {
  const [captions, setCaptions] = useState<any[]>([]);
  const [language, setLanguage] = useState('en');
  const [signLanguage, setSignLanguage] = useState('isl');
  const [consented, setConsented] = useState(false);
  const [avatarVisible, setAvatarVisible] = useState(true);
  const [avatarEvent, setAvatarEvent] = useState<any>(null);

  useEffect(() => {
    socket.on('caption_event', (data) => {
      setCaptions((prev) => [...prev.slice(-4), {
        id: Math.random().toString(),
        user_id: data.user_id,
        text: data.text,
        confidence: data.confidence
      }]);
    });

    socket.on('tts_event', (data) => {
      if (data.audio_url) {
        console.log(`[SignBridge TTS] Playing audio: ${data.audio_url}`);
      }
    });

    socket.on('avatar_frame', (data) => {
      setAvatarEvent(data);
      setTimeout(() => setAvatarEvent(null), data.duration_ms || 2000); // Clear after animation
    });

    const handleLocalCaption = (e: any) => {
      setCaptions((prev) => [...prev.slice(-4), {
        id: Math.random().toString(),
        user_id: 'Meeting',
        text: e.detail.text,
        confidence: 1.0
      }]);
    };

    const handleEdgeMessage = (message: any) => {
      if (message.type === 'EDGE_INFERENCE_RESULT') {
        // Feed the mocked edge inference output directly into the caption engine locally
        setCaptions((prev) => [...prev.slice(-4), {
          id: Math.random().toString(),
          user_id: 'You (Sign)',
          text: message.token,
          confidence: 0.99
        }]);

        // Also trigger the avatar dummy animation
        setAvatarEvent({ type: 'LOCAL_SIGN', duration_ms: 1000 });
      }
    };

    window.addEventListener('signbridge_local_caption', handleLocalCaption);
    chrome.runtime.onMessage.addListener(handleEdgeMessage);

    return () => {
      socket.off('caption_event');
      socket.off('tts_event');
      socket.off('avatar_frame');
      window.removeEventListener('signbridge_local_caption', handleLocalCaption);
      chrome.runtime.onMessage.removeListener(handleEdgeMessage);
    };
  }, []);

  const handleConsent = () => {
    setConsented(true);
    socket.connect();
    // Assuming a test session
    socket.emit('join_session', { session_id: 'test_meeting' });
    
    // Signal background worker to spawn offscreen document
    chrome.runtime.sendMessage({ type: 'CONSENT_GRANTED', sessionId: 'test_meeting' });
  };

  const toggleLanguage = () => {
    setLanguage(lang => lang === 'en' ? 'ta' : 'en');
  };

  const toggleSignLanguage = () => {
    setSignLanguage(sl => sl === 'isl' ? 'bsl' : 'isl');
    // Tell edge inference to switch model
    chrome.runtime.sendMessage({ type: 'SWITCH_ONNX_MODEL', lang: signLanguage === 'isl' ? 'bsl' : 'isl' });
  };

  const handleSendTTS = (text: string) => {
    socket.emit('tts_request', {
      session_id: 'test_meeting',
      text: text,
      lang: language
    });
  };

  return (
    <div className="w-full h-full relative pointer-events-none">
      {!consented && <ConsentBanner onAccept={handleConsent} />}
      {consented && (
        <>
          <ControlBar 
            onLanguageToggle={toggleLanguage} 
            language={language} 
            signLanguage={signLanguage}
            onSignLanguageToggle={toggleSignLanguage}
            onSendTTS={handleSendTTS} 
          />
          <AvatarPanel isVisible={avatarVisible} avatarEvent={avatarEvent} />
          <CaptionPanel captions={captions} />
        </>
      )}
    </div>
  );
};
