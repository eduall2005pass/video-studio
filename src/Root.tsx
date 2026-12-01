import React from 'react';
import { Composition } from 'remotion';
import { MainVideo, MainVideoProps } from './compositions/MainVideo';
import { ShortsVideo, ShortsVideoProps } from './compositions/ShortsVideo';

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

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainVideo"
        component={MainVideo}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={defaultMainProps}
      />
      <Composition
        id="MainVideo2K"
        component={MainVideo}
        durationInFrames={300}
        fps={30}
        width={2560}
        height={1440}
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
        width={1080}
        height={1920}
        defaultProps={defaultShortsProps}
      />
    </>
  );
};
