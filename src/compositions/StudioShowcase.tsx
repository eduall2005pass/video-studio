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
import { Code2, Cpu, Film, GitBranch, Sparkles, Zap } from 'lucide-react';
import { AnimatedBackground } from '../components/AnimatedBackground';
import { GlassCard } from '../components/GlassCard';
import { LowerThird } from '../components/LowerThird';
import { MotionText } from '../components/MotionText';
import { StatCounter } from '../components/StatCounter';
import { FONTS, getCanvasScale, PALETTES, PaletteKey } from '../theme';

export type StudioShowcaseProps = {
  title: string;
  subtitle: string;
  repoName: string;
  palette: PaletteKey;
};

const HeroScene: React.FC<{ title: string; subtitle: string; palette: PaletteKey }> = ({
  title,
  subtitle,
  palette,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const s = getCanvasScale(width, height);
  const colors = PALETTES[palette];

  const badgeProgress = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 120 },
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: 96 * s,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 28 * s,
          maxWidth: 1440 * s,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12 * s,
            padding: `${12 * s}px ${24 * s}px`,
            borderRadius: 999,
            background: `${colors.accent}22`,
            border: `1px solid ${colors.accent}55`,
            color: colors.text,
            fontFamily: FONTS.mono,
            fontSize: 20 * s,
            fontWeight: 600,
            transform: `scale(${interpolate(badgeProgress, [0, 1], [0.85, 1])})`,
            opacity: interpolate(badgeProgress, [0, 0.6], [0, 1], {
              extrapolateRight: 'clamp',
            }),
          }}
        >
          <Sparkles size={20 * s} color={colors.accent} />
          REMOTION + FFMPEG • GITHUB ACTIONS
        </div>

        <MotionText
          delayFrames={8}
          fontSize={104 * s}
          fontWeight={800}
          align="center"
          gradient={`linear-gradient(135deg, #FFFFFF 0%, #E4E4E7 45%, ${colors.accent} 100%)`}
        >
          {title}
        </MotionText>

        <MotionText
          delayFrames={18}
          fontSize={34 * s}
          fontWeight={400}
          color={colors.muted}
          align="center"
          letterSpacing="-0.01em"
          lineHeight={1.4}
        >
          {subtitle}
        </MotionText>
      </div>
    </AbsoluteFill>
  );
};

const MetricsScene: React.FC<{ palette: PaletteKey }> = ({ palette }) => {
  const { width, height } = useVideoConfig();
  const s = getCanvasScale(width, height);
  const colors = PALETTES[palette];
  const isVertical = height > width;

  const cards = [
    {
      icon: Film,
      value: 2,
      suffix: 'K',
      label: '1080p & 2560×1440 Mastering',
      delay: 6,
    },
    {
      icon: Zap,
      value: 5,
      suffix: ' MIN',
      label: 'Max Duration (9,000+ Frames)',
      delay: 14,
    },
    {
      icon: GitBranch,
      value: 100,
      suffix: '%',
      label: 'Hands-Free GitHub Auto-Render',
      delay: 22,
    },
  ];

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        padding: `${80 * s}px ${110 * s}px`,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 48 * s }}>
        <div>
          <MotionText
            delayFrames={0}
            fontSize={22 * s}
            fontWeight={600}
            color={colors.accent}
            letterSpacing="0.08em"
          >
            PRODUCTION CAPABILITIES
          </MotionText>
          <MotionText delayFrames={5} fontSize={62 * s} fontWeight={800}>
            Code-Driven Motion Graphics
          </MotionText>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isVertical ? '1fr' : 'repeat(3, 1fr)',
            gap: 28 * s,
          }}
        >
          {cards.map((item, idx) => {
            const Icon = item.icon;
            return (
              <GlassCard
                key={idx}
                delayFrames={item.delay}
                palette={palette}
                padding={36 * s}
                borderRadius={24 * s}
              >
                <div
                  style={{
                    width: 56 * s,
                    height: 56 * s,
                    borderRadius: 16 * s,
                    background: `${colors.accent}22`,
                    border: `1px solid ${colors.accent}44`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 24 * s,
                  }}
                >
                  <Icon size={28 * s} color={colors.accent} />
                </div>
                <StatCounter
                  value={item.value}
                  suffix={item.suffix}
                  label={item.label}
                  delayFrames={item.delay + 6}
                  palette={palette}
                  scale={s}
                />
              </GlassCard>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const PipelineScene: React.FC<{ repoName: string; palette: PaletteKey }> = ({
  repoName,
  palette,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const s = getCanvasScale(width, height);
  const colors = PALETTES[palette];
  const isVertical = height > width;

  const steps = [
    { icon: Code2, title: '1. Code Scenes', desc: 'React + Remotion TSX' },
    { icon: GitBranch, title: '2. Git Push', desc: repoName },
    { icon: Cpu, title: '3. Cloud Render', desc: 'GitHub Actions + FFmpeg' },
    { icon: Film, title: '4. MP4 Release', desc: '1080p / 2K Ready' },
  ];

  const lineProgress = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 22, stiffness: 70 },
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        padding: `${80 * s}px ${110 * s}px`,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 52 * s }}>
        <div>
          <MotionText
            delayFrames={0}
            fontSize={22 * s}
            fontWeight={600}
            color={colors.accent}
            letterSpacing="0.08em"
          >
            PERMANENT WORKFLOW
          </MotionText>
          <MotionText delayFrames={6} fontSize={60 * s} fontWeight={800}>
            Zero Local Storage Limits
          </MotionText>
        </div>

        <div style={{ position: 'relative' }}>
          {!isVertical && (
            <div
              style={{
                position: 'absolute',
                top: 64 * s,
                left: 60 * s,
                right: 60 * s,
                height: 4 * s,
                background: 'rgba(255,255,255,0.08)',
                borderRadius: 999,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${interpolate(lineProgress, [0, 1], [0, 100])}%`,
                  background: `linear-gradient(90deg, ${colors.accent}, ${colors.accentSecondary})`,
                }}
              />
            </div>
          )}

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: isVertical ? '1fr' : 'repeat(4, 1fr)',
              gap: 24 * s,
              position: 'relative',
              zIndex: 1,
            }}
          >
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <GlassCard
                  key={i}
                  delayFrames={8 + i * 8}
                  palette={palette}
                  padding={28 * s}
                  borderRadius={20 * s}
                >
                  <div
                    style={{
                      width: 52 * s,
                      height: 52 * s,
                      borderRadius: 14 * s,
                      background: `linear-gradient(135deg, ${colors.accent}, ${colors.accentSecondary})`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 20 * s,
                    }}
                  >
                    <Icon size={26 * s} color="#FFFFFF" />
                  </div>
                  <div
                    style={{
                      fontFamily: FONTS.sans,
                      fontSize: 26 * s,
                      fontWeight: 700,
                      color: colors.text,
                    }}
                  >
                    {step.title}
                  </div>
                  <div
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 17 * s,
                      color: colors.muted,
                      marginTop: 8 * s,
                    }}
                  >
                    {step.desc}
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </div>
      </div>

      <LowerThird
        title="eduall2005pass/video-studio"
        subtitle="Automated 1080p & 2K Video Production Pipeline"
        delayFrames={24}
        palette={palette}
        scale={s}
      />
    </AbsoluteFill>
  );
};

export const StudioShowcase: React.FC<StudioShowcaseProps> = ({
  title,
  subtitle,
  repoName,
  palette,
}) => {
  return (
    <AbsoluteFill>
      <AnimatedBackground palette={palette} showGrid />
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={105}>
          <HeroScene title={title} subtitle={subtitle} palette={palette} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 18 })}
        />
        <TransitionSeries.Sequence durationInFrames={120}>
          <MetricsScene palette={palette} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: 'from-right' })}
          timing={linearTiming({ durationInFrames: 18 })}
        />
        <TransitionSeries.Sequence durationInFrames={126}>
          <PipelineScene repoName={repoName} palette={palette} />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
