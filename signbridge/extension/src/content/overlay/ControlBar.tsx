import React, { useState } from 'react';
import { Settings, MicOff, Type, Send } from 'lucide-react';

interface ControlBarProps {
  onLanguageToggle: () => void;
  language: string;
  signLanguage: string;
  onSignLanguageToggle: () => void;
  onSendTTS: (text: string) => void;
}

export const ControlBar: React.FC<ControlBarProps> = ({ 
  onLanguageToggle, 
  language, 
  signLanguage,
  onSignLanguageToggle,
  onSendTTS 
}) => {
  const [ttsInput, setTtsInput] = useState('');

  const handleSend = () => {
    if (ttsInput.trim()) {
      onSendTTS(ttsInput.trim());
      setTtsInput('');
    }
  };

  return (
    <div className="absolute top-4 right-4 bg-gray-900/80 rounded-2xl px-4 py-3 flex items-center justify-between gap-4 backdrop-blur-md shadow-lg pointer-events-auto border border-gray-700">
      <div className="flex items-center gap-2">
        <span className="text-gray-300 font-bold text-sm tracking-wider">SignBridge</span>
      </div>
      <div className="w-px h-6 bg-gray-600"></div>
      
      <div className="flex gap-2">
        <button 
          onClick={onLanguageToggle}
          className="px-3 py-1 bg-blue-600 hover:bg-blue-500 rounded-lg text-white text-xs font-semibold transition-colors uppercase"
          title="Spoken Language"
        >
          {language === 'en' ? 'EN' : 'TA'}
        </button>
        <button 
          onClick={onSignLanguageToggle}
          className="px-3 py-1 bg-purple-600 hover:bg-purple-500 rounded-lg text-white text-xs font-semibold transition-colors uppercase"
          title="Sign Language Settings"
        >
          {signLanguage.toUpperCase()}
        </button>
      </div>

      <div className="flex items-center bg-gray-800 rounded-lg px-2 border border-gray-700">
        <input 
          type="text" 
          value={ttsInput}
          onChange={(e) => setTtsInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type to speak..." 
          className="bg-transparent text-white text-sm outline-none placeholder-gray-500 w-32 py-1"
        />
        <button onClick={handleSend} className="text-blue-400 hover:text-blue-300 p-1">
          <Send size={16} />
        </button>
      </div>

      <button className="text-gray-400 hover:text-white transition-colors" title="Settings">
        <Settings size={18} />
      </button>
    </div>
  );
};
