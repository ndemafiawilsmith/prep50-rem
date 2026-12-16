import React from 'react';
import {Composition} from 'remotion';
import {FPS, H, W} from './brand';
import {VIDEOS} from './manifests';
import {Video, totalFrames} from './Video';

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
