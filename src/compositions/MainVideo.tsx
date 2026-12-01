import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';

export interface SceneItem {
  heading: string;
  body: string;
}

export interface MainVideoProps {
  title: string;
  subtitle: string;
  accentColor: string;
  scenes: SceneItem[];
}

const TitleScene: React.FC<{
  title: string;
  subtitle: string;
  accentColor: string;
}> = ({ title, subtitle, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const scaleFactor = width / 1920;

  const titleProgress = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 120 },
  });
  const subtitleOpacity = interpolate(frame, [15, 35], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle at 20% 20%, #0f172a 0%, #020617 75%)',
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        color: '#f8fafc',
        padding: 120 * scaleFactor,
      }}
    >
      <div
        style={{
          width: 96 * scaleFactor,
          height: 8 * scaleFactor,
          borderRadius: 999,
          backgroundColor: accentColor,
          marginBottom: 32 * scaleFactor,
          transform: `scaleX(${titleProgress})`,
        }}
      />
      <h1
        style={{
          fontSize: 104 * scaleFactor,
          fontWeight: 800,
          letterSpacing: -2 * scaleFactor,
          margin: 0,
          textAlign: 'center',
          transform: `translateY(${interpolate(titleProgress, [0, 1], [40, 0])}px)`,
          opacity: titleProgress,
        }}
      >
        {title}
      </h1>
      <p
        style={{
          fontSize: 38 * scaleFactor,
          color: '#94a3b8',
          marginTop: 24 * scaleFactor,
          textAlign: 'center',
          opacity: subtitleOpacity,
        }}
      >
        {subtitle}
      </p>
    </AbsoluteFill>
  );
};

const ContentScene: React.FC<{
  heading: string;
  body: string;
  index: number;
  accentColor: string;
}> = ({ heading, body, index, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const scaleFactor = width / 1920;

  const enter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 110 },
  });

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(135deg, #090d1a 0%, #111827 100%)',
        justifyContent: 'center',
        padding: 140 * scaleFactor,
        fontFamily: 'system-ui, -apple-system, sans-serif',
        color: '#f8fafc',
      }}
    >
      <div
        style={{
          fontSize: 28 * scaleFactor,
          fontWeight: 700,
          color: accentColor,
          textTransform: 'uppercase',
          letterSpacing: 4 * scaleFactor,
          marginBottom: 20 * scaleFactor,
          opacity: enter,
        }}
      >
        0{index + 1}
      </div>
      <h2
        style={{
          fontSize: 78 * scaleFactor,
          fontWeight: 800,
          margin: 0,
          maxWidth: 1400 * scaleFactor,
          lineHeight: 1.1,
          transform: `translateY(${interpolate(enter, [0, 1], [30, 0])}px)`,
          opacity: enter,
        }}
      >
        {heading}
      </h2>
      <p
        style={{
          fontSize: 38 * scaleFactor,
          color: '#cbd5e1',
          marginTop: 28 * scaleFactor,
          maxWidth: 1200 * scaleFactor,
          lineHeight: 1.45,
          opacity: interpolate(frame, [10, 28], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        {body}
      </p>
    </AbsoluteFill>
  );
};

export const MainVideo: React.FC<MainVideoProps> = ({
  title,
  subtitle,
  accentColor,
  scenes,
}) => {
  const transitionDuration = 15;

  return (
    <AbsoluteFill style={{ backgroundColor: '#020617' }}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={110}>
          <TitleScene
            title={title}
            subtitle={subtitle}
            accentColor={accentColor}
          />
        </TransitionSeries.Sequence>

        {scenes.map((scene, idx) => (
          <React.Fragment key={idx}>
            <TransitionSeries.Transition
              presentation={idx % 2 === 0 ? slide({ direction: 'from-right' }) : fade()}
              timing={linearTiming({ durationInFrames: transitionDuration })}
            />
            <TransitionSeries.Sequence durationInFrames={110}>
              <ContentScene
                heading={scene.heading}
                body={scene.body}
                index={idx}
                accentColor={accentColor}
              />
            </TransitionSeries.Sequence>
          </React.Fragment>
        ))}
      </TransitionSeries>
    </AbsoluteFill>
  );
};
