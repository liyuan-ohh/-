import { PaletteMode } from "./types";

export const DEFAULT_SETTINGS = {
  paletteMode: PaletteMode.STARRY_NIGHT,
  brushSize: 5.0,
  strokeLength: 15,
  particleCount: 4000, // Increased for better coverage
  opacity: 0.92,
  colorVibrance: 1.4,
  flowIntensity: 8.0, // Stronger edge following
  swirlTurbulence: 0.6,
  audioReactivity: 1.5,
};

// Colors are in [R, G, B] format
export const PALETTES: Record<PaletteMode, number[][] | null> = {
  [PaletteMode.TRUE_COLOR]: null,
  [PaletteMode.STARRY_NIGHT]: [
    [10, 15, 40],   // Darkest Blue/Black
    [25, 40, 90],   // Dark Blue
    [40, 70, 140],  // Mid Blue
    [90, 130, 190], // Light Blue/Sky
    [180, 200, 220],// Pale Blue/White
    [240, 200, 50], // Golden Yellow
    [255, 230, 100],// Light Yellow
    [200, 140, 20]  // Orange/Bronze
  ],
  [PaletteMode.SUNFLOWERS]: [
    [40, 20, 5],    // Deep Brown
    [90, 60, 20],   // Brown
    [150, 160, 60], // Olive Green
    [230, 180, 20], // Deep Yellow
    [255, 220, 50], // Bright Yellow
    [255, 250, 180],// Pale Yellow
    [130, 180, 120] // Sage Green
  ],
  [PaletteMode.PORTRAIT]: [
    [30, 20, 20],   // Shadow
    [80, 50, 40],   // Dark Skin
    [160, 100, 80], // Mid Skin
    [220, 160, 120],// Light Skin
    [255, 210, 170],// Highlight
    [70, 90, 70],   // Background Green
    [40, 50, 80]    // Background Blue
  ],
  [PaletteMode.CYBERPUNK]: [
    [5, 5, 15],     // Almost Black
    [20, 10, 40],   // Dark Purple
    [0, 200, 255],  // Cyan Neon
    [255, 0, 150],  // Magenta Neon
    [200, 255, 0],  // Lime Neon
    [240, 240, 255] // White
  ]
};