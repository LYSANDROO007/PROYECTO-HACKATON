import React from 'react';

interface WaveformVisualizerProps {
  active: boolean;
}

const HEIGHTS = [16, 28, 42, 34, 48, 30, 44, 24, 36, 20];

export const WaveformVisualizer: React.FC<WaveformVisualizerProps> = ({ active }) => {
  return (
    <div
      aria-hidden="true"
      className="flex h-14 items-center justify-center gap-1.5"
    >
      {HEIGHTS.map((h, idx) => (
        <span
          key={idx}
          style={{
            height: `${h}px`,
            animationDelay: `${idx * 0.08}s`,
          }}
          className={`w-1.5 rounded-full bg-white/90 transition-all ${
            active ? 'rc-wave-bar' : 'scale-y-50 opacity-50'
          }`}
        />
      ))}
    </div>
  );
};
