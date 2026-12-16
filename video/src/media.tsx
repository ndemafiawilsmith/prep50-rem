import React from 'react';
import {Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import icons from '../public/icons/library.json';
import sfxLib from '../public/sfx/library.json';
import musicLib from '../public/music/library.json';
import {Scene} from './types';

const SFX = sfxLib as Record<string, {file: string}>;
const ICONS = icons as Record<string, {'3d': string}>;
const MUSIC = musicLib as Record<string, {file: string}>;

/* ---------- sound effects ---------- */
const SFX_GAIN = 0.7; // keep effects under the voice

export const Sfx: React.FC<{name: string; at?: number; volume?: number}> = ({name, at = 0, volume = 0.55}) => {
	const entry = SFX[name];
	if (!entry) return null;
	return (
		<Sequence from={Math.max(0, Math.round(at))} layout="none" name={`sfx ${name}`}>
			<Audio src={staticFile(entry.file)} volume={volume * SFX_GAIN} />
		</Sequence>
	);
};

/* ---------- premium 3D icon (Microsoft Fluent 3D, MIT) ---------- */
export const Icon3D: React.FC<{name: string; size?: number; delay?: number; float?: boolean; glow?: string; style?: React.CSSProperties}> = ({
	name,
	size = 240,
	delay = 0,
	float = true,
	glow,
	style,
}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const entry = ICONS[name];
	if (!entry) return null;
	const p = spring({frame: f - delay, fps, config: {damping: 9, mass: 0.8}});
	const bob = float ? Math.sin((f - delay) / 14) * 10 : 0;
	const tilt = float ? Math.sin((f - delay) / 22) * 4 : 0;
	return (
		<div style={{position: 'relative', width: size, height: size, ...style}}>
			{glow ? (
				<div
					style={{
						position: 'absolute',
						inset: -size * 0.25,
						borderRadius: '50%',
						background: `radial-gradient(circle, ${glow} 0%, transparent 65%)`,
						opacity: p * (0.75 + Math.sin(f / 10) * 0.15),
					}}
				/>
			) : null}
			<Img
				src={staticFile(entry['3d'])}
				style={{
					position: 'absolute',
					inset: 0,
					width: size,
					height: size,
					transform: `translateY(${bob + (1 - p) * 120}px) scale(${interpolate(p, [0, 1], [0.2, 1])}) rotate(${tilt + (1 - p) * -30}deg)`,
					opacity: Math.min(1, p * 1.6),
					filter: 'drop-shadow(0 24px 30px rgba(0,0,0,0.45))',
				}}
			/>
		</div>
	);
};

/* ---------- background music with voice ducking ---------- */
export const MusicBed: React.FC<{name?: string; scenes: Scene[]; sceneStarts: number[]; total: number}> = ({name, scenes, sceneStarts, total}) => {
	const {fps} = useVideoConfig();
	if (!name || !MUSIC[name]) return null;
	// frames where the narrator is speaking
	const speech = scenes.map((s, i) => [sceneStarts[i], sceneStarts[i] + Math.ceil(s.duration * fps)] as const);
	const LOUD = 0.2; // music between lines (~10 dB under the voice)
	const DUCK = 0.07; // music while the voice speaks (~20 dB under)
	const volume = (f: number) => {
		const talking = speech.some(([a, b]) => f >= a - 4 && f <= b + 6);
		const base = talking ? DUCK : LOUD;
		const fadeIn = interpolate(f, [0, 20], [0, 1], {extrapolateRight: 'clamp'});
		const fadeOut = interpolate(f, [total - 45, total - 1], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		return base * fadeIn * fadeOut;
	};
	return <Audio src={staticFile(MUSIC[name].file)} volume={volume} loop />;
};

/* ---------- default sound design per scene type ---------- */
export const SceneSfx: React.FC<{scene: Scene; durationInFrames: number; video: string}> = ({scene, durationInFrames}) => {
	const custom = scene.sfx ?? [];
	const v = scene.visual;
	return (
		<>
			{/* transition into every scene */}
			<Sfx name="whoosh-soft" at={0} volume={0.35} />
			{scene.style === 'stamp' || v === 'lekki-x' ? <Sfx name="stamp-thud" at={6} volume={0.8} /> : null}
			{scene.style === 'stamp' ? <Sfx name="impact-hit" at={6} volume={0.45} /> : null}
			{scene.style === 'quote' ? <Sfx name="pop" at={4} volume={0.4} /> : null}
			{scene.style === 'big' ? <Sfx name="swoosh-up" at={4} volume={0.45} /> : null}
			{custom.map((n, i) => (
				<Sfx key={n + i} name={n} at={10 + i * 18} volume={0.55} />
			))}
			{v === 'ep-open' ? (
				<>
					<Sfx name="whoosh-heavy" at={0} volume={0.5} />
					<Sfx name="impact-hit" at={5} volume={0.5} />
				</>
			) : null}
			{v === 'qt-open' ? (
				<>
					<Sfx name="drum-roll" at={0} volume={0.45} />
					<Sfx name="impact-hit" at={6} volume={0.5} />
				</>
			) : null}
			{v === 'qt-end' ? <Sfx name="crowd-ooh" at={4} volume={0.3} /> : null}
			{v === 'ep-prev' ? <Sfx name="rm-page-turn" at={2} volume={0.5} /> : null}
			{v === 'ep-next' ? (
				<>
					<Sfx name="riser" at={0} volume={0.45} />
					<Sfx name="impact-hit" at={6} volume={0.45} />
				</>
			) : null}
			{v === 'quiz-q' || v === 'question' || v === 'ep-quiz-q' || v === 'qt-q' ? (
				<>
					{[10, 18, 26, 34].map((at) => (
						<Sfx key={at} name="pop" at={at} volume={0.3} />
					))}
					<Sfx name="countdown" at={durationInFrames - 6 - 3 * 30} volume={0.3} />
				</>
			) : null}
			{v === 'quiz-a' || v === 'answer' || v === 'ep-quiz-a' || v === 'qt-a' ? (
				<>
					<Sfx name="correct" at={2} volume={0.7} />
					<Sfx name="crowd-ooh" at={8} volume={0.25} />
				</>
			) : null}
			{v === 'cta' ? (
				<>
					<Sfx name="whoosh-heavy" at={0} volume={0.5} />
					<Sfx name="reveal-shimmer" at={8} volume={0.6} />
					<Sfx name="notification" at={30} volume={0.5} />
				</>
			) : null}
		</>
	);
};
