import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { FONTS, getCanvasScale } from '../../theme';
import {
  AtmosphereType,
  ENDING_CARD_SEC,
  FILM_FPS,
  FILM_SCENES,
  FilmScene,
} from './scenesData';

const ARABIC_FONT = '"Noto Naskh Arabic", "Amiri", "Traditional Arabic", serif';
const BENGALI_FONT = `"Noto Sans Bengali", "Hind Siliguri", ${FONTS.sans}`;

const RainOverlay: React.FC<{ frame: number; scale: number }> = ({ frame, scale }) => {
  const drops = React.useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        x: ((i * 97) % 100),
        speed: 14 + (i % 7) * 3.5,
        length: 28 + (i % 4) * 14,
        offset: (i * 53) % 100,
        opacity: 0.14 + (i % 5) * 0.04,
      })),
    []
  );

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      {drops.map((d, i) => {
        const y = ((frame * d.speed * 0.15 + d.offset) % 120) - 10;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${d.x}%`,
              top: `${y}%`,
              width: 1.5 * scale,
              height: d.length * scale,
              background:
                'linear-gradient(180deg, rgba(186,230,253,0), rgba(186,230,253,0.75))',
              opacity: d.opacity,
              transform: 'rotate(11deg)',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const DustMotesOverlay: React.FC<{
  frame: number;
  warm: boolean;
  scale: number;
}> = ({ frame, warm, scale }) => {
  const motes = React.useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        x: (i * 41 + 7) % 96,
        y: (i * 67 + 13) % 92,
        size: 3 + (i % 4) * 2.2,
        phase: i * 0.7,
        speed: 0.025 + (i % 5) * 0.006,
      })),
    []
  );

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      {motes.map((m, i) => {
        const driftY = Math.sin(frame * m.speed + m.phase) * 18 * scale;
        const driftX = Math.cos(frame * m.speed * 0.7 + m.phase) * 14 * scale;
        const pulse = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(frame * 0.04 + m.phase));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${m.x}%`,
              top: `${m.y}%`,
              width: m.size * scale,
              height: m.size * scale,
              borderRadius: '50%',
              background: warm ? '#FDE68A' : '#BAE6FD',
              boxShadow: warm
                ? `0 0 ${12 * scale}px rgba(251, 191, 36, 0.75)`
                : `0 0 ${10 * scale}px rgba(147, 197, 253, 0.5)`,
              opacity: pulse,
              transform: `translate(${driftX}px, ${driftY}px)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const AtmosphereLayer: React.FC<{
  type: AtmosphereType;
  tint: string;
  frame: number;
  scale: number;
}> = ({ type, tint, frame, scale }) => {
  const isWarm = type === 'fajr' || type === 'sunrise';
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', inset: 0, backgroundColor: tint }} />
      {type === 'rain' && <RainOverlay frame={frame} scale={scale} />}
      {(type === 'moonlight' || type === 'predawn' || isWarm) && (
        <DustMotesOverlay frame={frame} warm={isWarm} scale={scale} />
      )}
      {isWarm && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 30% 20%, rgba(253, 224, 71, 0.16) 0%, transparent 58%)',
          }}
        />
      )}
      {/* Cinematic vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 50% 48%, transparent 50%, rgba(0, 0, 0, 0.62) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

const CinemaScene: React.FC<{
  scene: FilmScene;
  isFirstScene: boolean;
}> = ({ scene, isFirstScene }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = getCanvasScale(width, height);
  const totalFrames = scene.durationSec * FILM_FPS;

  // Smooth fade in/out for seamless cinema transitions
  const sceneOpacity = interpolate(
    frame,
    [0, 22, totalFrames - 22, totalFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Slow cinematic Ken Burns camera movement
  const camProgress = interpolate(frame, [0, totalFrames], [0, 1], {
    easing: Easing.inOut(Easing.sin),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const imgScale = interpolate(
    camProgress,
    [0, 1],
    [scene.camera.startScale, scene.camera.endScale]
  );
  const imgX = interpolate(camProgress, [0, 1], [scene.camera.startX, scene.camera.endX]) * s;
  const imgY = interpolate(camProgress, [0, 1], [scene.camera.startY, scene.camera.endY]) * s;

  // Subtle chapter indicator (fades in after opening title on Scene 1, immediately on others)
  const chapterStart = isFirstScene ? 110 : 16;
  const chapterOpacity = interpolate(
    frame,
    [chapterStart, chapterStart + 18, chapterStart + 84, chapterStart + 104],
    [0, 0.92, 0.92, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Opening title overlay (only during first 4.6 seconds of Scene 1)
  const titleOpacity = isFirstScene
    ? interpolate(frame, [10, 32, 86, 112], [0, 1, 1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Calculate active verbatim Bengali subtitle cue synchronized to voiceover
  const voStartFrame = Math.round(scene.voDelaySec * FILM_FPS);
  const voTotalFrames = Math.round(scene.voDurationSec * FILM_FPS);
  const totalWeight = scene.subtitles.reduce((acc, c) => acc + c.weight, 0);

  let activeSubtitle: { text: string; opacity: number } | null = null;
  if (frame >= voStartFrame && frame <= voStartFrame + voTotalFrames + 12) {
    let cursor = voStartFrame;
    for (const cue of scene.subtitles) {
      const cueFrames = (cue.weight / totalWeight) * voTotalFrames;
      const cueEnd = cursor + cueFrames;
      if (frame >= cursor && frame <= cueEnd + 6) {
        const subOpacity = interpolate(
          frame,
          [cursor, cursor + 8, cueEnd - 8, cueEnd + 4],
          [0, 1, 1, 0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        );
        activeSubtitle = { text: cue.text, opacity: subOpacity };
        break;
      }
      cursor = cueEnd;
    }
  }

  return (
    <AbsoluteFill style={{ backgroundColor: '#04060B', opacity: sceneOpacity }}>
      {/* Animated 2D Cinema Artwork */}
      <AbsoluteFill style={{ overflow: 'hidden' }}>
        <Img
          src={staticFile(scene.image)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `translate(${imgX}px, ${imgY}px) scale(${imgScale})`,
          }}
        />
      </AbsoluteFill>

      {/* Atmospheric Lighting, Rain & Particles */}
      <AtmosphereLayer
        type={scene.atmosphere}
        tint={scene.tint}
        frame={frame}
        scale={s}
      />

      {/* Subtle Cinema Letterbox Bars */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 52 * s,
          backgroundColor: '#030408',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 52 * s,
          backgroundColor: '#030408',
        }}
      />

      {/* Opening Film Title Card over Scene 1 */}
      {isFirstScene && titleOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: `rgba(3, 5, 12, ${0.72 * titleOpacity})`,
            opacity: titleOpacity,
            padding: 80 * s,
          }}
        >
          <div style={{ textAlign: 'center', maxWidth: 1440 * s }}>
            <div
              style={{
                fontFamily: BENGALI_FONT,
                fontSize: 24 * s,
                fontWeight: 500,
                letterSpacing: '0.14em',
                color: '#93C5FD',
                marginBottom: 22 * s,
              }}
            >
              ইসলামিক অ্যানিমেটেড শর্ট ফিল্ম
            </div>
            <div
              style={{
                fontFamily: BENGALI_FONT,
                fontSize: 74 * s,
                fontWeight: 700,
                color: '#F8FAFC',
                lineHeight: 1.25,
                textShadow: '0 8px 32px rgba(0,0,0,0.75)',
              }}
            >
              যাকে পেতে গিয়ে রবকে ভুলে গিয়েছিলাম
            </div>
            <div
              style={{
                width: 140 * s,
                height: 3 * s,
                margin: `${28 * s}px auto 0`,
                background:
                  'linear-gradient(90deg, transparent, rgba(147,197,253,0.85), transparent)',
              }}
            />
          </div>
        </AbsoluteFill>
      )}

      {/* Subtle Top-Left Chapter Badge */}
      {chapterOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: 76 * s,
            left: 72 * s,
            opacity: chapterOpacity,
            padding: `${10 * s}px ${22 * s}px`,
            borderRadius: 999,
            background: 'rgba(6, 10, 20, 0.62)',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            fontFamily: BENGALI_FONT,
            fontSize: 22 * s,
            fontWeight: 500,
            color: '#E2E8F0',
          }}
        >
          {scene.chapter}
        </div>
      )}

      {/* Crisp Verbatim Bengali Subtitles */}
      {activeSubtitle && activeSubtitle.opacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 110 * s,
            right: 110 * s,
            bottom: 84 * s,
            display: 'flex',
            justifyContent: 'center',
            opacity: activeSubtitle.opacity,
          }}
        >
          <div
            style={{
              background: 'rgba(4, 7, 15, 0.78)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: 16 * s,
              padding: `${18 * s}px ${34 * s}px`,
              maxWidth: 1520 * s,
              textAlign: 'center',
              fontFamily: BENGALI_FONT,
              fontSize: 33 * s,
              fontWeight: 500,
              lineHeight: 1.5,
              color: '#F8FAFC',
              textShadow: '0 2px 10px rgba(0, 0, 0, 0.9)',
            }}
          >
            {activeSubtitle.text}
          </div>
        </div>
      )}

      {/* Synchronized Verbatim Bengali Narrator Voiceover */}
      <Sequence from={voStartFrame}>
        <Audio src={staticFile(scene.audio)} volume={1.0} />
      </Sequence>
    </AbsoluteFill>
  );
};

const QuranicEndingCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = getCanvasScale(width, height);
  const totalFrames = ENDING_CARD_SEC * FILM_FPS;

  const containerOpacity = interpolate(
    frame,
    [0, 28, totalFrames - 28, totalFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const arabicOpacity = interpolate(frame, [16, 46], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const arabicY = interpolate(frame, [16, 46], [24 * s, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const transOpacity = interpolate(frame, [46, 76], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const closingOpacity = interpolate(frame, [110, 146], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#06080E',
        opacity: containerOpacity,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {/* Warm Golden Dawn Ambient Glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 42%, rgba(217, 119, 6, 0.24) 0%, rgba(15, 23, 42, 0.65) 55%, #05070C 100%)',
        }}
      />
      <DustMotesOverlay frame={frame} warm scale={s} />

      <div
        style={{
          position: 'relative',
          zIndex: 2,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 26 * s,
          padding: 96 * s,
        }}
      >
        <div
          dir="rtl"
          style={{
            fontFamily: ARABIC_FONT,
            fontSize: 96 * s,
            fontWeight: 700,
            color: '#FDE68A',
            letterSpacing: '0.02em',
            textShadow: '0 8px 36px rgba(245, 158, 11, 0.45)',
            opacity: arabicOpacity,
            transform: `translateY(${arabicY}px)`,
          }}
        >
          فَفِرُّوا إِلَى اللَّهِ
        </div>

        <div
          style={{
            opacity: transOpacity,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14 * s,
          }}
        >
          <div
            style={{
              fontFamily: BENGALI_FONT,
              fontSize: 44 * s,
              fontWeight: 600,
              color: '#F8FAFC',
            }}
          >
            “সুতরাং তোমরা আল্লাহর দিকে ছুটে যাও।”
          </div>
          <div
            style={{
              fontFamily: BENGALI_FONT,
              fontSize: 26 * s,
              fontWeight: 400,
              color: '#CBD5E1',
            }}
          >
            সূরা আয-যারিয়াত — ৫১:৫০
          </div>
        </div>

        <div
          style={{
            width: 180 * s,
            height: 2 * s,
            marginTop: 18 * s,
            background:
              'linear-gradient(90deg, transparent, rgba(253, 230, 138, 0.7), transparent)',
            opacity: closingOpacity,
          }}
        />

        <div
          style={{
            fontFamily: BENGALI_FONT,
            fontSize: 38 * s,
            fontWeight: 600,
            color: '#FCD34D',
            marginTop: 8 * s,
            opacity: closingOpacity,
          }}
        >
          ফিরে আসার দরজা এখনো খোলা।
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const RabkeVhuleFilm: React.FC = () => {
  let startFrame = 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#04060B' }}>
      {/* Subtle Non-Instrumental Nature Breeze Ambient Bed */}
      <Audio src={staticFile('assets/rabke-vhule/ambient-breeze.mp3')} volume={0.32} />

      {FILM_SCENES.map((scene, index) => {
        const from = startFrame;
        const durationInFrames = scene.durationSec * FILM_FPS;
        startFrame += durationInFrames;

        return (
          <Sequence key={scene.id} from={from} durationInFrames={durationInFrames}>
            <CinemaScene scene={scene} isFirstScene={index === 0} />
          </Sequence>
        );
      })}

      <Sequence from={startFrame} durationInFrames={ENDING_CARD_SEC * FILM_FPS}>
        <QuranicEndingCard />
      </Sequence>
    </AbsoluteFill>
  );
};
