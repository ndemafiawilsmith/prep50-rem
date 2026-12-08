import React from 'react';
import {Composition} from 'remotion';
import {FPS, H, W} from './brand';
import {Video, totalFrames} from './Video';
import {Scene} from './types';
import novelSwitch from '../public/audio/novel-switch/manifest.json';
import storyCh01 from '../public/audio/story-ch01-agbara-ara/manifest.json';

const VIDEOS: Record<string, Scene[]> = {
	'novel-switch': novelSwitch as Scene[],
	'story-ch01-agbara-ara': storyCh01 as Scene[],
};

export const Root: React.FC = () => (
	<>
		{Object.entries(VIDEOS).map(([id, scenes]) => (
			<Composition
				key={id}
				id={id}
				component={Video}
				durationInFrames={totalFrames(scenes, FPS)}
				fps={FPS}
				width={W}
				height={H}
				defaultProps={{video: id, scenes}}
			/>
		))}
	</>
);
