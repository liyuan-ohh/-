import React, { useRef, useEffect, useState, useCallback } from 'react';
import { AppSettings, PaletteMode, AudioData } from '../types';
import { PALETTES } from '../constants';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  angle: number;
  lastX: number;
  lastY: number;
}

interface VanGoghRendererProps {
  settings: AppSettings;
  audioFile: File | null;
  onAudioPlayStateChange: (isPlaying: boolean) => void;
  audioToggleSignal: number;
}

const VanGoghRenderer: React.FC<VanGoghRendererProps> = ({ 
  settings, 
  audioFile,
  onAudioPlayStateChange,
  audioToggleSignal
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const processCanvasRef = useRef<HTMLCanvasElement | null>(null);
  
  const particlesRef = useRef<Particle[]>([]);
  const requestRef = useRef<number>();
  
  // Audio Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioSourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const audioDataRef = useRef<AudioData>({ bass: 0, mid: 0, treble: 0, volume: 0 });

  // Precompute palette colors for faster lookup
  const cachedPaletteRef = useRef<number[][] | null>(null);

  // Initialize Particles
  const initParticles = useCallback((count: number, width: number, height: number) => {
    const particles: Particle[] = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        lastX: Math.random() * width,
        lastY: Math.random() * height,
        vx: 0,
        vy: 0,
        age: Math.random() * 50,
        life: 20 + Math.random() * 40,
        size: Math.random() * 2 + 1,
        angle: Math.random() * Math.PI * 2
      });
    }
    particlesRef.current = particles;
  }, []);

  // WebCam Setup
  useEffect(() => {
    const startVideo = async () => {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play();
          }
        } catch (err) {
          console.error("Error accessing webcam:", err);
        }
      }
    };
    startVideo();

    const pc = document.createElement('canvas');
    // Slightly higher resolution for better edge detection
    pc.width = 320; 
    pc.height = 240;
    processCanvasRef.current = pc;

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Audio Setup
  useEffect(() => {
    if (!audioFile) return;

    if (audioContextRef.current) {
      audioContextRef.current.close();
    }

    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.8;
    analyserRef.current = analyser;

    const audioEl = new Audio();
    audioEl.src = URL.createObjectURL(audioFile);
    audioEl.loop = true;
    audioElementRef.current = audioEl;

    const source = audioCtx.createMediaElementSource(audioEl);
    source.connect(analyser);
    analyser.connect(audioCtx.destination);
    
    audioEl.play().then(() => onAudioPlayStateChange(true)).catch(e => console.log("Audio play blocked", e));
    audioSourceRef.current = source;
    audioContextRef.current = audioCtx;

    return () => {
      audioEl.pause();
      audioEl.src = '';
    };
  }, [audioFile, onAudioPlayStateChange]);

  useEffect(() => {
    if (audioElementRef.current) {
      if (audioElementRef.current.paused) {
        audioElementRef.current.play();
        onAudioPlayStateChange(true);
      } else {
        audioElementRef.current.pause();
        onAudioPlayStateChange(false);
      }
    }
  }, [audioToggleSignal, onAudioPlayStateChange]);

  // Adjust particle count
  useEffect(() => {
    if (canvasRef.current) {
      initParticles(settings.particleCount, canvasRef.current.width, canvasRef.current.height);
    }
  }, [settings.particleCount, initParticles]);

  // Find nearest color in palette (Euclidean distance in RGB space)
  const getNearestColor = (r: number, g: number, b: number, palette: number[][]) => {
    let minDist = Infinity;
    let closest = palette[0];

    for (let i = 0; i < palette.length; i++) {
      const color = palette[i];
      const dist = (r - color[0]) ** 2 + (g - color[1]) ** 2 + (b - color[2]) ** 2;
      if (dist < minDist) {
        minDist = dist;
        closest = color;
      }
    }
    return closest;
  };

  // Main Render Loop
  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { alpha: false });
    const video = videoRef.current;
    const pCanvas = processCanvasRef.current;
    const pCtx = pCanvas?.getContext('2d', { willReadFrequently: true });

    if (canvas && ctx && video && video.readyState === 4 && pCanvas && pCtx) {
      
      // 1. Audio Analysis
      if (analyserRef.current) {
        const bufferLength = analyserRef.current.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyserRef.current.getByteFrequencyData(dataArray);

        const bassEnd = Math.floor(bufferLength * 0.1);
        const midEnd = Math.floor(bufferLength * 0.5);
        
        let bassSum = 0, midSum = 0, trebleSum = 0;
        for(let i=0; i<bufferLength; i++) {
           if(i < bassEnd) bassSum += dataArray[i];
           else if (i < midEnd) midSum += dataArray[i];
           else trebleSum += dataArray[i];
        }

        audioDataRef.current = {
          bass: (bassSum / bassEnd) / 255,
          mid: (midSum / (midEnd - bassEnd)) / 255,
          treble: (trebleSum / (bufferLength - midEnd)) / 255,
          volume: (dataArray.reduce((a, b) => a + b, 0) / bufferLength) / 255
        };
      } else {
        // Decay
        const decay = 0.95;
        audioDataRef.current.bass *= decay;
        audioDataRef.current.mid *= decay;
        audioDataRef.current.treble *= decay;
      }

      const { bass, mid, treble, volume } = audioDataRef.current;
      const audioFactor = settings.audioReactivity; 

      // 2. Process Video Input for Flow Field
      // Draw video small to calculate gradients efficiently
      pCtx.drawImage(video, 0, 0, pCanvas.width, pCanvas.height);
      const imgData = pCtx.getImageData(0, 0, pCanvas.width, pCanvas.height);
      const pixelData = imgData.data;
      const pW = pCanvas.width;
      const pH = pCanvas.height;
      const w = canvas.width;
      const h = canvas.height;
      const scaleX = w / pW;
      const scaleY = h / pH;

      // 3. Clear Main Canvas
      // Use a dark blue-black for Starry Night feel instead of pure black
      ctx.fillStyle = `rgba(10, 15, 30, ${1 - settings.opacity * 0.2})`; 
      ctx.fillRect(0, 0, w, h);

      const palette = PALETTES[settings.paletteMode];
      
      // Constants calculated once per frame
      const flowStrength = settings.flowIntensity * (1 + bass * 0.5 * audioFactor);
      const turbulence = settings.swirlTurbulence + (treble * audioFactor * 0.5);
      const strokeLen = settings.strokeLength * (0.8 + volume * 0.4 * audioFactor);
      const brushSize = settings.brushSize * (0.8 + mid * 0.5 * audioFactor);
      
      // Loop Particles
      for (let i = 0; i < particlesRef.current.length; i++) {
        const p = particlesRef.current[i];

        // Map particle to video grid
        const px = Math.floor(p.x / scaleX);
        const py = Math.floor(p.y / scaleY);
        
        // Safety clamp
        const safePx = Math.max(1, Math.min(px, pW - 2));
        const safePy = Math.max(1, Math.min(py, pH - 2));

        // Get index
        const idx = (safePy * pW + safePx) * 4;

        // --- GRADIENT FLOW FIELD ---
        // Calculate Sobel-like gradient to detect edges
        // We look at neighbors to find direction of brightness change
        
        // Indices for neighbors
        const leftIdx = (safePy * pW + (safePx - 1)) * 4;
        const rightIdx = (safePy * pW + (safePx + 1)) * 4;
        const upIdx = ((safePy - 1) * pW + safePx) * 4;
        const downIdx = ((safePy + 1) * pW + safePx) * 4;

        // Helper for luminance
        const getLum = (i: number) => 0.299 * pixelData[i] + 0.587 * pixelData[i+1] + 0.114 * pixelData[i+2];

        const lumL = getLum(leftIdx);
        const lumR = getLum(rightIdx);
        const lumU = getLum(upIdx);
        const lumD = getLum(downIdx);

        const dx = lumR - lumL;
        const dy = lumD - lumU;

        // Angle perpendicular to gradient = along the edge
        let flowAngle = Math.atan2(dy, dx) + Math.PI / 2;
        
        // Edge Strength: how strong is the contrast here?
        const edgeMag = Math.sqrt(dx*dx + dy*dy);
        const isEdge = edgeMag > 20; // Threshold

        // If it's a flat area, add noise/swirl. If edge, follow strictly.
        if (!isEdge) {
            // Perlin-ish swirl based on position
            const noise = Math.sin(p.x * 0.005) * Math.cos(p.y * 0.005) * 5;
            flowAngle += noise * turbulence;
            // Also rotate slowly over time
            flowAngle += (Date.now() * 0.0005) % (Math.PI * 2); 
        } else {
            // Enhanced edge following
            flowAngle += (Math.random() - 0.5) * 0.2; // Slight jitter for "hand painted" look
        }

        // Smoothly interpolate angle
        const angleDiff = flowAngle - p.angle;
        // Handle wrap-around for angle interpolation
        let dAngle = angleDiff;
        while (dAngle <= -Math.PI) dAngle += Math.PI*2;
        while (dAngle > Math.PI) dAngle -= Math.PI*2;
        
        p.angle += dAngle * 0.2; // Smoothing factor

        // Speed
        const speed = (2 + bass * 4) * (isEdge ? 1.5 : 1.0); // Edges flow faster

        p.vx = Math.cos(p.angle) * speed;
        p.vy = Math.sin(p.angle) * speed;

        p.lastX = p.x;
        p.lastY = p.y;
        p.x += p.vx;
        p.y += p.vy;

        // Respawn logic
        p.age++;
        // Respawn if too old OR out of bounds
        if (p.age > p.life || p.x < 0 || p.x > w || p.y < 0 || p.y > h) {
            p.x = Math.random() * w;
            p.y = Math.random() * h;
            p.lastX = p.x;
            p.lastY = p.y;
            p.age = 0;
            p.angle = Math.random() * Math.PI * 2;
            p.life = 20 + Math.random() * 40;
        }

        // --- DRAWING ---
        // Get Original Color
        let r = pixelData[idx];
        let g = pixelData[idx + 1];
        let b = pixelData[idx + 2];

        // Apply Palette (Quantization)
        if (palette) {
            const mapped = getNearestColor(r, g, b, palette);
            r = mapped[0];
            g = mapped[1];
            b = mapped[2];
        } else {
            // Vibrance boost for True Color
            if (settings.colorVibrance > 1.0) {
                 const avg = (r+g+b)/3;
                 r = avg + (r - avg) * settings.colorVibrance;
                 g = avg + (g - avg) * settings.colorVibrance;
                 b = avg + (b - avg) * settings.colorVibrance;
            }
        }

        ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.lineWidth = brushSize * (Math.random() * 0.5 + 0.7); // Varied thickness
        ctx.lineCap = 'round';
        
        ctx.beginPath();
        ctx.moveTo(p.lastX, p.lastY);
        
        // Quadratic bezier for smoother, curved strokes
        const cpX = (p.lastX + p.x) / 2 + (Math.random() - 0.5) * (turbulence * 10);
        const cpY = (p.lastY + p.y) / 2 + (Math.random() - 0.5) * (turbulence * 10);
        
        ctx.quadraticCurveTo(cpX, cpY, p.x, p.y);
        ctx.stroke();
      }
    }
    
    requestRef.current = requestAnimationFrame(animate);
  }, [settings]);

  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
        initParticles(settings.particleCount, window.innerWidth, window.innerHeight);
      }
    };
    
    window.addEventListener('resize', handleResize);
    handleResize(); 

    requestRef.current = requestAnimationFrame(animate);
    return () => {
      window.removeEventListener('resize', handleResize);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [animate, initParticles, settings.particleCount]);

  return (
    <>
      <video ref={videoRef} className="hidden" muted playsInline />
      <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full block" />
    </>
  );
};

export default VanGoghRenderer;