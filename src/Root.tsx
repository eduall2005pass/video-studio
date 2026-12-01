import React from 'react';
import { Composition } from 'remotion';
import { StudioShowcase, StudioShowcaseProps } from './compositions/StudioShowcase';
import { MainVideo, MainVideoProps } from './compositions/MainVideo';
import { ShortsVideo, ShortsVideoProps } from './compositions/ShortsVideo';
import { RabkeVhuleFilm } from './projects/rabke-vhule/RabkeVhuleFilm';
import { FILM_FPS, TOTAL_FILM_FRAMES } from './projects/rabke-vhule/scenesData';
import { RESOLUTIONS } from './theme';

const defaultShowcaseProps: StudioShowcaseProps = {
  title: 'Video Studio',
  subtitle: 'Pro 1080p & 2K Motion Graphics • Direct GitHub Sync & Cloud Render',
  repoName: 'eduall2005pass/video-studio',
  palette: 'studio',
};

const defaultMainProps: MainVideoProps = {
  title: 'Video Studio',
  subtitle: 'Remotion 4.0 + FFmpeg Cloud Pipeline',
  accentColor: '#38bdf8',
  scenes: [
    {
      heading: 'Scene-by-Scene Precision',
      body: 'Build 1080p Full HD and 2K QHD motion graphics with code.',
    },
    {
      heading: 'Automated Cloud Rendering',
      body: 'Trigger GitHub Actions anytime to export high-bitrate MP4.',
    },
  ],
};

const defaultShortsProps: ShortsVideoProps = {
  hook: 'Studio-Grade Shorts',
  tagline: '9:16 Vertical • 1080x1920 • 30fps',
  accentColor: '#f43f5e',
  points: [
    'Clean kinetic typography',
    'Smooth spring transitions',
    'Direct cloud MP4 export',
  ],
};

// StudioShowcase total = 105 + 120 + 126 - 18 - 18 = 315 frames (10.5s @ 30fps)
const SHOWCASE_FRAMES = 315;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="RabkeVhuleFilm"
        component={RabkeVhuleFilm}
        durationInFrames={TOTAL_FILM_FRAMES}
        fps={FILM_FPS}
        width={RESOLUTIONS['1080p'].width}
        height={RESOLUTIONS['1080p'].height}
      />

      <Composition
        id="RabkeVhuleFilm-2K"
        component={RabkeVhuleFilm}
        durationInFrames={TOTAL_FILM_FRAMES}
        fps={FILM_FPS}
        width={RESOLUTIONS['2k'].width}
        height={RESOLUTIONS['2k'].height}
      />

      <Composition
        id="StudioShowcase-1080p"
        component={StudioShowcase}
        durationInFrames={SHOWCASE_FRAMES}
        fps={30}
        width={RESOLUTIONS['1080p'].width}
        height={RESOLUTIONS['1080p'].height}
        defaultProps={defaultShowcaseProps}
      />

      <Composition
        id="StudioShowcase-2K"
        component={StudioShowcase}
        durationInFrames={SHOWCASE_FRAMES}
        fps={30}
        width={RESOLUTIONS['2k'].width}
        height={RESOLUTIONS['2k'].height}
        defaultProps={defaultShowcaseProps}
      />

      <Composition
        id="StudioShowcase-Shorts"
        component={StudioShowcase}
        durationInFrames={SHOWCASE_FRAMES}
        fps={30}
        width={RESOLUTIONS.shorts.width}
        height={RESOLUTIONS.shorts.height}
        defaultProps={defaultShowcaseProps}
      />

      <Composition
        id="MainVideo"
        component={MainVideo}
        durationInFrames={300}
        fps={30}
        width={RESOLUTIONS['1080p'].width}
        height={RESOLUTIONS['1080p'].height}
        defaultProps={defaultMainProps}
      />

      <Composition
        id="MainVideo2K"
        component={MainVideo}
        durationInFrames={300}
        fps={30}
        width={RESOLUTIONS['2k'].width}
        height={RESOLUTIONS['2k'].height}
        defaultProps={{
          ...defaultMainProps,
          subtitle: '2K QHD (2560x1440) Cloud Render',
        }}
      />

      <Composition
        id="ShortsVideo"
        component={ShortsVideo}
        durationInFrames={300}
        fps={30}
        width={RESOLUTIONS.shorts.width}
        height={RESOLUTIONS.shorts.height}
        defaultProps={defaultShortsProps}
      />
    </>
  );
};
