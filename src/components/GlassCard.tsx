import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { PALETTES, PaletteKey } from '../theme';

interface GlassCardProps {
  children: React.ReactNode;
  delayFrames?: number;
  palette?: PaletteKey;
  padding?: number;
  borderRadius?: number;
  style?: React.CSSProperties;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  delayFrames = 0,
  palette = 'studio',
  padding = 36,
  borderRadius = 24,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const colors = PALETTES[palette];

  const progress = spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: { damping: 16, stiffness: 110, mass: 0.85 },
  });

  const scale = interpolate(progress, [0, 1], [0.92, 1]);
  const translateY = interpolate(progress, [0, 1], [32, 0]);
  const opacity = interpolate(progress, [0, 0.5], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        background: colors.surface,
        border: `1px solid ${colors.border}`,
        borderRadius,
        padding,
        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
        transform: `translateY(${translateY}px) scale(${scale})`,
        opacity,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
