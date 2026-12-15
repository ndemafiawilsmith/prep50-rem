import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig} from 'remotion';
import {Background, Captions, ProgressBar, Watermark} from './components';
import {Icon3D, MusicBed, SceneSfx} from './media';
import {ChapterBadge, NO_CAPTIONS, SCENES, SELF_ICON} from './scenes';
import {Scene, sceneFrames} from './types';
import {QT_SCENES} from './quiztime';

const ALL = {...SCENES, ...QT_SCENES};

export const Video: React.FC<{video: string; scenes: Scene[]}> = ({video, scenes}) => {
	const {fps} = useVideoConfig();
	const starts: number[] = [];
	let from = 0;
	const seqs = scenes.map((s) => {
		const dur = sceneFrames(s, fps);
		starts.push(from);
		const Comp = ALL[s.visual];
		const el = (
			<Sequence key={s.id} from={from} durationInFrames={dur} name={`${s.id} · ${s.visual}`}>
				<Comp durationInFrames={dur} video={video} scene={s} />
				{/* accent icon for scenes that don't place their own */}
				{s.icon && !SELF_ICON.has(s.visual) ? (
					<Icon3D name={s.icon} size={190} delay={8} glow="rgba(250,194,45,0.35)" style={{position: 'absolute', right: 60, top: 1090}} />
				) : null}
				{NO_CAPTIONS.has(s.visual) ? null : <Captions words={s.words} />}
				<Audio src={staticFile(s.audio)} />
				<SceneSfx scene={s} durationInFrames={dur} video={video} />
			</Sequence>
		);
		from += dur;
		return el;
	});
	return (
		<AbsoluteFill>
			<Background />
			{seqs}
			<MusicBed name={scenes[0]?.music} scenes={scenes} sceneStarts={starts} total={from} />
			{scenes[0]?.chapter ? <ChapterBadge n={scenes[0].chapter} title={scenes[0].chapterTitle ?? ''} episode={scenes[0].episode} /> : null}
			<Watermark />
			<ProgressBar />
		</AbsoluteFill>
	);
};

export const totalFrames = (scenes: Scene[], fps: number) => scenes.reduce((a, s) => a + sceneFrames(s, fps), 0);
