import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { PALETTES, PaletteKey } from '../theme';

interface AnimatedBackgroundProps {
  palette?: PaletteKey;
  showGrid?: boolean;
}

export const AnimatedBackground: React.FC<AnimatedBackgroundProps> = ({
  palette = 'studio',
  showGrid = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const colors = PALETTES[palette];
  const t = frame / fps;

  const orb1X = 20 + Math.sin(t * 0.45) * 8;
  const orb1Y = 25 + Math.cos(t * 0.35) * 6;
  const orb2X = 80 + Math.cos(t * 0.4) * 7;
  const orb2Y = 75 + Math.sin(t * 0.5) * 8;

  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg, overflow: 'hidden' }}>
      {/* Ambient gradient mesh orbs */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `
            radial-gradient(circle at ${orb1X}% ${orb1Y}%, ${colors.accent}33 0%, transparent 45%),
            radial-gradient(circle at ${orb2X}% ${orb2Y}%, ${colors.accentSecondary}2B 0%, transparent 48%)
          `,
        }}
      />

      {/* Subtle architectural grid */}
      {showGrid && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)
            `,
            backgroundSize: '64px 64px',
            maskImage: 'radial-gradient(circle at 50% 50%, black 40%, transparent 95%)',
            WebkitMaskImage: 'radial-gradient(circle at 50% 50%, black 40%, transparent 95%)',
          }}
        />
      )}

      {/* Subtle vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
