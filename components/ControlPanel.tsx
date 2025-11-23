import React, { useRef } from 'react';
import { AppSettings, PaletteMode } from '../types';
import { Music, Eye, Upload, Activity, Paintbrush, Wind } from 'lucide-react';

interface ControlPanelProps {
  settings: AppSettings;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  onAudioUpload: (file: File) => void;
  isAudioPlaying: boolean;
  toggleAudio: () => void;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ 
  settings, 
  updateSettings, 
  onAudioUpload,
  isAudioPlaying,
  toggleAudio
}) => {
  const [activeTab, setActiveTab] = React.useState<'visuals' | 'audio'>('visuals');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleRangeChange = (key: keyof AppSettings, value: number) => {
    updateSettings({ [key]: value });
  };

  const handlePaletteChange = (mode: PaletteMode) => {
    updateSettings({ paletteMode: mode });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onAudioUpload(e.target.files[0]);
    }
  };

  return (
    <div className="absolute top-4 right-4 w-80 bg-gray-950/80 backdrop-blur-md border border-gray-800 rounded-2xl shadow-2xl text-white overflow-hidden flex flex-col max-h-[90vh] transition-all duration-300 z-50">
      
      {/* Header */}
      <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-900/50">
        <div className="flex items-center gap-2 text-gold-500 font-bold text-lg">
          <Paintbrush size={20} />
          <span>Van Gogh FX</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex p-2 gap-2 bg-gray-900/30">
        <button 
          onClick={() => setActiveTab('visuals')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'visuals' ? 'bg-gold-500 text-gray-900' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
        >
          <Eye size={16} /> VISUALS
        </button>
        <button 
          onClick={() => setActiveTab('audio')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'audio' ? 'bg-gold-500 text-gray-900' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
        >
          <Music size={16} /> AUDIO
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        
        {activeTab === 'visuals' && (
          <>
            {/* Palette Mode */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                <Paintbrush size={12} /> Palette Mode
              </div>
              <div className="grid grid-cols-2 gap-2">
                {Object.values(PaletteMode).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => handlePaletteChange(mode)}
                    className={`px-3 py-2 text-xs rounded-md border transition-all ${
                      settings.paletteMode === mode
                        ? 'bg-gold-500/10 border-gold-500 text-gold-400 font-medium shadow-[0_0_10px_rgba(245,158,11,0.2)]'
                        : 'bg-gray-800 border-transparent text-gray-400 hover:bg-gray-700'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <hr className="border-gray-800" />

            {/* Brushwork */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                <Activity size={12} /> Brushwork
              </div>

              <ControlSlider 
                label="Brush Size" 
                value={settings.brushSize} 
                min={1} max={15} step={0.5} 
                onChange={(v) => handleRangeChange('brushSize', v)} 
              />
              <ControlSlider 
                label="Stroke Length" 
                value={settings.strokeLength} 
                min={5} max={50} step={1} 
                onChange={(v) => handleRangeChange('strokeLength', v)} 
              />
              <ControlSlider 
                label="Particle Count" 
                value={settings.particleCount} 
                min={500} max={5000} step={100} 
                onChange={(v) => handleRangeChange('particleCount', v)} 
                highlight={settings.particleCount > 3000 ? "High GPU" : ""}
              />
               <ControlSlider 
                label="Opacity" 
                value={settings.opacity} 
                min={0.1} max={1.0} step={0.05} 
                onChange={(v) => handleRangeChange('opacity', v)} 
              />
            </div>

            <hr className="border-gray-800" />

            {/* Physics & Style */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                <Wind size={12} /> Physics & Style
              </div>
              
              <ControlSlider 
                label="Color Vibrance" 
                value={settings.colorVibrance} 
                min={0} max={3} step={0.1} 
                onChange={(v) => handleRangeChange('colorVibrance', v)} 
              />
               <ControlSlider 
                label="Flow Intensity" 
                value={settings.flowIntensity} 
                min={0} max={10} step={0.5} 
                onChange={(v) => handleRangeChange('flowIntensity', v)} 
              />
               <ControlSlider 
                label="Swirl / Turbulence" 
                value={settings.swirlTurbulence} 
                min={0} max={2} step={0.1} 
                onChange={(v) => handleRangeChange('swirlTurbulence', v)} 
              />
            </div>
          </>
        )}

        {activeTab === 'audio' && (
          <div className="space-y-6">
            <div className="bg-gray-900 p-4 rounded-xl border border-gray-800 flex flex-col items-center justify-center text-center space-y-3">
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept="audio/*" 
                className="hidden" 
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                <Upload size={18} /> Upload Music
              </button>
              <p className="text-xs text-gray-500">
                Supports MP3, WAV, OGG. <br/> Audio frequencies will drive particle speed and flow.
              </p>
            </div>

            {isAudioPlaying && (
               <button 
               onClick={toggleAudio}
               className="w-full py-2 bg-gold-500/20 text-gold-400 border border-gold-500/50 rounded-lg flex items-center justify-center gap-2 transition-colors hover:bg-gold-500/30"
             >
               {isAudioPlaying ? "Pause Audio" : "Resume Audio"}
             </button>
            )}

            <hr className="border-gray-800" />

            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                <Activity size={12} /> Audio Physics
              </div>
              <ControlSlider 
                label="Reactivity Strength" 
                value={settings.audioReactivity} 
                min={0} max={3} step={0.1} 
                onChange={(v) => handleRangeChange('audioReactivity', v)} 
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (val: number) => void;
  highlight?: string;
}

const ControlSlider: React.FC<SliderProps> = ({ label, value, min, max, step, onChange, highlight }) => {
  return (
    <div className="space-y-2 group">
      <div className="flex justify-between items-center text-sm">
        <span className="text-gray-300 group-hover:text-white transition-colors">{label}</span>
        <div className="flex items-center gap-2">
           {highlight && <span className="text-[10px] text-red-400 font-bold uppercase">{highlight}</span>}
           <span className="text-gold-400 font-mono">{value}</span>
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-gold-500 hover:accent-gold-400"
      />
    </div>
  );
};

export default ControlPanel;