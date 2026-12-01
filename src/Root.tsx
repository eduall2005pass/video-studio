import React from 'react';
import { Composition } from 'remotion';
import { StudioShowcase, StudioShowcaseProps } from './compositions/StudioShowcase';
import { RESOLUTIONS } from './theme';

const defaultShowcaseProps: StudioShowcaseProps = {
  title: 'Video Studio',
  subtitle: 'Pro 1080p & 2K Motion Graphics • Direct GitHub Sync & Cloud Render',
  repoName: 'eduall2005pass/video-studio',
  palette: 'studio',
};

// Total duration = 105 + 120 + 126 - 18 - 18 = 315 frames (10.5s @ 30fps)
const SHOWCASE_FRAMES = 315;

export const RemotionRoot: React.FC = () => {
  return (
    <>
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
    </>
  );
};
