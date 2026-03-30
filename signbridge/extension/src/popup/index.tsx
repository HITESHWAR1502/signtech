import React from 'react';
import { createRoot } from 'react-dom/client';
import '../content/overlay.css'; // Using the same styling setup

const Popup = () => {
  return (
    <div className="w-[300px] bg-gray-900 border border-gray-700 text-white p-4 font-sans shadow-lg">
      <h1 className="text-xl font-bold mb-4">SignBridge</h1>
      <p className="text-sm text-gray-400 mb-4">Accessibility overlay is active for your current meeting platform.</p>
      
      <div className="flex flex-col gap-2">
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" className="rounded" defaultChecked />
          <span>Enable Captions</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" className="rounded" defaultChecked />
          <span>Sign Text-to-Speech</span>
        </label>
      </div>
      
      <button className="mt-4 w-full bg-blue-600 hover:bg-blue-500 py-2 rounded text-sm font-semibold transition-colors">
        System Settings
      </button>
    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<Popup />);
