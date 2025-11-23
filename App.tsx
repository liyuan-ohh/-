import React, { useState } from 'react';
import VanGoghRenderer from './components/VanGoghRenderer';
import ControlPanel from './components/ControlPanel';
import { AppSettings, PaletteMode } from './types';
import { DEFAULT_SETTINGS } from './constants';

const App: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioToggleSignal, setAudioToggleSignal] = useState(0);

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const handleAudioUpload = (file: File) => {
    setAudioFile(file);
    setIsAudioPlaying(true);
  };

  const toggleAudio = () => {
    setAudioToggleSignal(prev => prev + 1);
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      {/* Background/Renderer Layer */}
      <VanGoghRenderer 
        settings={settings}
        audioFile={audioFile}
        onAudioPlayStateChange={setIsAudioPlaying}
        audioToggleSignal={audioToggleSignal}
      />

      {/* Foreground UI Layer */}
      <ControlPanel 
        settings={settings} 
        updateSettings={updateSettings} 
        onAudioUpload={handleAudioUpload}
        isAudioPlaying={isAudioPlaying}
        toggleAudio={toggleAudio}
      />
      
      {/* Instructions Overlay (fades out if needed, or static footer) */}
      <div className="absolute bottom-4 left-4 text-white/40 text-xs pointer-events-none select-none">
        <p>Allow Camera Access. Play Music for Effects.</p>
        <p>FPS: Optimized for GPU acceleration</p>
      </div>
    </div>
  );
};

export default App;