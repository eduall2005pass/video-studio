import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONTS, PALETTES, PaletteKey } from '../theme';

interface LowerThirdProps {
  title: string;
  subtitle: string;
  delayFrames?: number;
  palette?: PaletteKey;
  scale?: number;
}

export const LowerThird: React.FC<LowerThirdProps> = ({
  title,
  subtitle,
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
    config: { damping: 18, stiffness: 130 },
  });

  const translateX = interpolate(progress, [0, 1], [-80 * scale, 0]);
  const opacity = interpolate(progress, [0, 0.45], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 72 * scale,
        bottom: 64 * scale,
        display: 'flex',
        alignItems: 'stretch',
        gap: 18 * scale,
        transform: `translateX(${translateX}px)`,
        opacity,
      }}
    >
      <div
        style={{
          width: 6 * scale,
          borderRadius: 999,
          background: `linear-gradient(180deg, ${colors.accent}, ${colors.accentSecondary})`,
        }}
      />
      <div
        style={{
          background: 'rgba(9, 9, 11, 0.82)',
          border: `1px solid ${colors.border}`,
          borderRadius: 14 * scale,
          padding: `${16 * scale}px ${26 * scale}px`,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.sans,
            fontSize: 26 * scale,
            fontWeight: 700,
            color: colors.text,
            lineHeight: 1.2,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 16 * scale,
            color: colors.muted,
            marginTop: 4 * scale,
          }}
        >
          {subtitle}
        </div>
      </div>
    </div>
  );
};
