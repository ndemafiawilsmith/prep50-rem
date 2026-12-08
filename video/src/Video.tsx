import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig} from 'remotion';
import {Background, Captions, ProgressBar, Watermark} from './components';
import {NO_CAPTIONS, SCENES} from './scenes';
import {Scene, sceneFrames} from './types';
import {ChapterBadge} from './scenes';

export const Video: React.FC<{video: string; scenes: Scene[]}> = ({video, scenes}) => {
	const {fps} = useVideoConfig();
	let from = 0;
	return (
		<AbsoluteFill>
			<Background />
			{scenes.map((s) => {
				const dur = sceneFrames(s, fps);
				const Comp = SCENES[s.visual];
				const el = (
					<Sequence key={s.id} from={from} durationInFrames={dur} name={`${s.id} · ${s.visual}`}>
						<Comp durationInFrames={dur} video={video} scene={s} />
						{NO_CAPTIONS.has(s.visual) ? null : <Captions words={s.words} />}
						<Audio src={staticFile(s.audio)} />
					</Sequence>
				);
				from += dur;
				return el;
			})}
			{scenes[0]?.chapter ? <ChapterBadge n={scenes[0].chapter} title={scenes[0].chapterTitle ?? ''} /> : null}
			<Watermark />
			<ProgressBar />
		</AbsoluteFill>
	);
};

export const totalFrames = (scenes: Scene[], fps: number) => scenes.reduce((a, s) => a + sceneFrames(s, fps), 0);
