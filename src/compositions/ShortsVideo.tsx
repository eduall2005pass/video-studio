import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export interface ShortsVideoProps {
  hook: string;
  tagline: string;
  accentColor: string;
  points: string[];
}

export const ShortsVideo: React.FC<ShortsVideoProps> = ({
  hook,
  tagline,
  accentColor,
  points,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const headerEnter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 120 },
  });
  const progress = frame / durationInFrames;

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, #09090b 0%, #18181b 100%)',
        padding: '160px 84px',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        color: '#fafafa',
        justifyContent: 'space-between',
      }}
    >
      <div>
        <div
          style={{
            display: 'inline-block',
            padding: '12px 24px',
            borderRadius: 999,
            backgroundColor: `${accentColor}22`,
            border: `2px solid ${accentColor}`,
            color: accentColor,
            fontSize: 28,
            fontWeight: 700,
            marginBottom: 36,
            opacity: headerEnter,
          }}
        >
          {tagline}
        </div>
        <h1
          style={{
            fontSize: 96,
            fontWeight: 900,
            lineHeight: 1.08,
            margin: 0,
            transform: `translateY(${interpolate(headerEnter, [0, 1], [40, 0])}px)`,
            opacity: headerEnter,
          }}
        >
          {hook}
        </h1>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        {points.map((point, idx) => {
          const itemSpring = spring({
            frame: frame - (25 + idx * 20),
            fps,
            config: { damping: 16, stiffness: 110 },
          });
          return (
            <div
              key={idx}
              style={{
                backgroundColor: 'rgba(255,255,255,0.06)',
                borderLeft: `8px solid ${accentColor}`,
                borderRadius: 20,
                padding: '32px 36px',
                fontSize: 40,
                fontWeight: 600,
                transform: `translateX(${interpolate(itemSpring, [0, 1], [60, 0])}px)`,
                opacity: itemSpring,
              }}
            >
              {point}
            </div>
          );
        })}
      </div>

      <div
        style={{
          width: '100%',
          height: 10,
          borderRadius: 999,
          backgroundColor: 'rgba(255,255,255,0.14)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${Math.min(100, progress * 100)}%`,
            height: '100%',
            backgroundColor: accentColor,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
