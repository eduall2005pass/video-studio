import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONTS, PALETTES, PaletteKey } from '../theme';

interface StatCounterProps {
  value: number;
  suffix?: string;
  prefix?: string;
  label: string;
  delayFrames?: number;
  palette?: PaletteKey;
  scale?: number;
}

export const StatCounter: React.FC<StatCounterProps> = ({
  value,
  suffix = '',
  prefix = '',
  label,
  delayFrames = 0,
  palette = 'studio',
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const colors = PALETTES[palette];

  const progress = spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: { damping: 24, stiffness: 80, mass: 1 },
  });

  const currentVal = Math.round(interpolate(progress, [0, 1], [0, value]));
  const barWidth = interpolate(progress, [0, 1], [0, 100]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 * scale }}>
      <div
        style={{
          fontFamily: FONTS.sans,
          fontSize: 56 * scale,
          fontWeight: 800,
          color: colors.text,
          letterSpacing: '-0.03em',
          lineHeight: 1,
        }}
      >
        {prefix}
        {currentVal}
        <span style={{ color: colors.accent }}>{suffix}</span>
      </div>
      <div
        style={{
          fontFamily: FONTS.sans,
          fontSize: 20 * scale,
          fontWeight: 500,
          color: colors.muted,
        }}
      >
        {label}
      </div>
      <div
        style={{
          height: 4 * scale,
          width: '100%',
          background: 'rgba(255,255,255,0.08)',
          borderRadius: 999,
          overflow: 'hidden',
          marginTop: 6 * scale,
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${barWidth}%`,
            background: `linear-gradient(90deg, ${colors.accent}, ${colors.accentSecondary})`,
            borderRadius: 999,
          }}
        />
      </div>
    </div>
  );
};
