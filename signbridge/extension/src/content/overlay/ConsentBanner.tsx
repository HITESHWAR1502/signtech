import React, { useState } from 'react';

interface ConsentBannerProps {
  onAccept: () => void;
}

export const ConsentBanner: React.FC<ConsentBannerProps> = ({ onAccept }) => {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="absolute top-0 left-0 w-full h-full bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center pointer-events-auto">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-8 max-w-lg shadow-2xl">
        <h2 className="text-2xl font-bold text-white mb-4">Privacy & Consent</h2>
        <p className="text-gray-300 mb-6 leading-relaxed">
          SignBridge captures session data (audio or meeting captions) to provide real-time translations. 
          Your raw video or full biometrics are never extracted. We use 3D anonymized landmarks to understand signs.
        </p>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => {
              setIsVisible(false);
              onAccept();
            }}
            className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-lg font-semibold transition-all shadow-[0_0_15px_rgba(37,99,235,0.5)]"
          >
            I Consent & Allow Capture
          </button>
          <button 
            onClick={() => setIsVisible(false)}
            className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-3 rounded-lg font-semibold transition-colors"
          >
            Opt-Out
          </button>
        </div>
      </div>
    </div>
  );
};
