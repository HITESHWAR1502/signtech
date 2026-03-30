import React from 'react';

interface Caption {
  id: string;
  user_id: string;
  text: string;
  confidence: number;
}

interface CaptionPanelProps {
  captions: Caption[];
}

export const CaptionPanel: React.FC<CaptionPanelProps> = ({ captions }) => {
  return (
    <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 w-[80%] max-w-3xl">
      <div className="flex flex-col gap-2 p-4 max-h-48 overflow-y-auto bg-black/70 rounded-xl backdrop-blur-md border border-white/10 shadow-2xl pointer-events-auto">
        {captions.length === 0 ? (
          <div className="text-gray-400 text-center italic text-sm">Listening for captions...</div>
        ) : (
          captions.map((cap) => (
            <div key={cap.id} className="text-white text-lg flex items-start">
              <span className="font-bold text-blue-400 mr-2">{cap.user_id}:</span>
              <span>{cap.text}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
