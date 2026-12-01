import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONTS } from '../theme';

interface MotionTextProps {
  children: React.ReactNode;
  delayFrames?: number;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  gradient?: string;
  align?: 'left' | 'center' | 'right';
  letterSpacing?: string;
  lineHeight?: number;
  style?: React.CSSProperties;
}

export const MotionText: React.FC<MotionTextProps> = ({
  children,
  delayFrames = 0,
  fontSize = 64,
  fontWeight = 700,
  color = '#FAFAFA',
  gradient,
  align = 'left',
  letterSpacing = '-0.025em',
  lineHeight = 1.12,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: { damping: 18, stiffness: 120, mass: 0.9 },
  });

  const translateY = interpolate(progress, [0, 1], [44, 0]);
  const opacity = interpolate(progress, [0, 0.6], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <div style={{ overflow: 'hidden', textAlign: align, ...style }}>
      <div
        style={{
          fontFamily: FONTS.sans,
          fontSize,
          fontWeight,
          letterSpacing,
          lineHeight,
          transform: `translateY(${translateY}px)`,
          opacity,
          ...(gradient
            ? {
                background: gradient,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }
            : { color }),
        }}
      >
        {children}
      </div>
    </div>
  );
};
