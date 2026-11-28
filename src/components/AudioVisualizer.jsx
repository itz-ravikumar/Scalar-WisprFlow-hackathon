import React, { useEffect, useRef } from 'react';

/**
 * Animated VU-meter & audio waveform canvas
 * Visualizes voice input level and acoustic activity.
 */
export default function AudioVisualizer({ isListening, audioLevel = 0.5, isSpeaking = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let phase = 0;
    const numBars = 32;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const width = canvas.width;
      const height = canvas.height;
      const barWidth = width / numBars - 2;

      phase += 0.08;

      for (let i = 0; i < numBars; i++) {
        let barHeight = 4; // base resting height

        if (isListening || isSpeaking) {
          // Dynamic harmonic height based on listening state and voice energy
          const frequency = i * 0.25;
          const sineWave = Math.sin(phase + frequency) * 0.5 + 0.5;
          const noise = (Math.random() - 0.5) * 0.2;
          const energyMultiplier = isSpeaking ? 0.75 : 0.85;

          barHeight = Math.max(4, (sineWave + noise) * height * energyMultiplier);
        }

        const x = i * (barWidth + 2);
        const y = (height - barHeight) / 2;

        // Gradient for kirana soundbox look
        const gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
        if (isSpeaking) {
          gradient.addColorStop(0, '#10B981'); // Emerald green for soundbox TTS speech
          gradient.addColorStop(1, '#059669');
        } else if (isListening) {
          gradient.addColorStop(0, '#3B82F6'); // Electric Blue for listening mic
          gradient.addColorStop(1, '#2563EB');
        } else {
          gradient.addColorStop(0, '#94A3B8');
          gradient.addColorStop(1, '#64748B');
        }

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 3);
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isListening, isSpeaking]);

  return (
    <div className="w-full flex items-center justify-center">
      <canvas
        ref={canvasRef}
        width={320}
        height={48}
        className="w-full max-w-[340px] h-12 rounded-lg bg-slate-900/60 shadow-inner px-2"
      />
    </div>
  );
}
