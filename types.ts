export enum PaletteMode {
  TRUE_COLOR = 'True Color',
  STARRY_NIGHT = 'Starry Night',
  SUNFLOWERS = 'Sunflowers',
  PORTRAIT = 'Portrait',
  CYBERPUNK = 'Cyberpunk'
}

export interface AppSettings {
  // Visuals
  paletteMode: PaletteMode;
  brushSize: number;
  strokeLength: number;
  particleCount: number;
  opacity: number;
  
  // Physics & Style
  colorVibrance: number; // Saturation boost
  flowIntensity: number; // How much particles follow image contours
  swirlTurbulence: number; // Random noise influence
  
  // Audio
  audioReactivity: number; // Global audio influence multiplier
}

export interface AudioData {
  bass: number; // 0-1
  mid: number;  // 0-1
  treble: number; // 0-1
  volume: number; // 0-1
}