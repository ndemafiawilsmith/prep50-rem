import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, fontFamily} from './brand';
import {Chip, Headline, Pop, SlideIn} from './components';
import {Scene} from './types';

/* Full-bleed illustration with a slow Ken Burns move and readability gradients. */
export const Illustration: React.FC<{src: string; durationInFrames: number; dir?: number; dim?: number; blur?: number; grey?: number}> = ({
	src,
	durationInFrames,
	dir = 1,
	dim = 0,
	blur = 0,
	grey = 0,
}) => {
	const f = useCurrentFrame();
	const t = Math.min(1, f / Math.max(1, durationInFrames));
	const scale = interpolate(t, [0, 1], [1.04, 1.16]);
	const x = interpolate(t, [0, 1], [0, 34 * dir]);
	const y = interpolate(t, [0, 1], [0, -26]);
	const fade = interpolate(f, [0, 8], [0, 1], {extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{overflow: 'hidden', opacity: fade}}>
			<Img
				src={staticFile(src)}
				style={{
					width: '100%',
					height: '100%',
					objectFit: 'cover',
					transform: `scale(${scale}) translate(${x}px, ${y}px)`,
					filter: `blur(${blur}px) grayscale(${grey})`,
				}}
			/>
			{/* top + bottom gradients so badge, cards and captions stay readable */}
			<AbsoluteFill
				style={{
					background:
						'linear-gradient(180deg, rgba(5,30,32,0.70) 0%, rgba(5,30,32,0.0) 26%, rgba(5,30,32,0.0) 56%, rgba(5,30,32,0.88) 80%, rgba(5,30,32,0.95) 100%)',
				}}
			/>
			{dim ? <AbsoluteFill style={{background: `rgba(5,30,32,${dim})`}} /> : null}
		</AbsoluteFill>
	);
};

const ACCENTS = [C.orange, C.yellow, C.lightBlue, C.red];

/* Fact card that sits over the illustration (top area). */
const FactCard: React.FC<{scene: Scene}> = ({scene}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const card = scene.card ?? '';
	const accent = ACCENTS[(scene.beat ?? 0) % ACCENTS.length];
	if (scene.style === 'stamp') {
		const p = spring({frame: f - 8, fps, config: {damping: 9, mass: 0.6}});
		return (
			<div style={{position: 'absolute', top: 245, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
				<div
					style={{
						transform: `rotate(-4deg) scale(${interpolate(p, [0, 1], [2.4, 1])})`,
						opacity: Math.min(1, p * 2),
						border: `10px solid ${C.red}`,
						color: C.red,
						background: 'rgba(255,255,255,0.94)',
						borderRadius: 22,
						padding: '22px 36px',
						maxWidth: 820,
						fontFamily,
						fontWeight: 900,
						fontSize: card.length > 30 ? 52 : 68,
						textAlign: 'center',
						lineHeight: 1.12,
					}}
				>
					{card}
				</div>
			</div>
		);
	}
	const isQuote = scene.style === 'quote';
	return (
		<div style={{position: 'absolute', top: 235, left: 60, right: 60}}>
			<SlideIn delay={6} dir={(scene.beat ?? 0) % 2 ? -1 : 1}>
				<div
					style={{
						background: isQuote ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.93)',
						borderRadius: 30,
						padding: isQuote ? '34px 44px 34px 44px' : '30px 40px',
						borderLeft: `20px solid ${accent}`,
						boxShadow: '0 18px 50px rgba(0,0,0,0.45)',
						fontFamily,
						fontWeight: 900,
						fontSize: card.length > 48 ? 46 : card.length > 30 ? 54 : scene.style === 'big' ? 72 : 62,
						color: C.tealDeep,
						lineHeight: 1.14,
						fontStyle: isQuote ? 'italic' : 'normal',
					}}
				>
					{card}
				</div>
			</SlideIn>
		</div>
	);
};

export const IllBeat: React.FC<{scene: Scene; durationInFrames: number}> = ({scene, durationInFrames}) => (
	<AbsoluteFill>
		<Illustration src={scene.image!} durationInFrames={durationInFrames} dir={(scene.beat ?? 0) % 2 ? -1 : 1} />
		{scene.card ? <FactCard scene={scene} /> : null}
	</AbsoluteFill>
);

/* Episode title card. */
export const EpOpen: React.FC<{scene: Scene; durationInFrames: number}> = ({scene, durationInFrames}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Illustration src={scene.image!} durationInFrames={durationInFrames} dim={0.45} blur={2} />
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', padding: '0 70px', gap: 34}}>
				<Pop>
					<div style={{display: 'flex', alignItems: 'center', gap: 18}}>
						<Img src={staticFile('img/wounds-to-wings.jpg')} style={{width: 70, borderRadius: 8, boxShadow: '0 8px 20px rgba(0,0,0,0.5)'}} />
						<div style={{fontFamily, fontWeight: 900, fontSize: 44, color: C.white, letterSpacing: 6}}>WOUNDS TO WINGS</div>
					</div>
				</Pop>
				<Pop delay={5}>
					<div
						style={{
							fontFamily,
							fontWeight: 900,
							fontSize: 190,
							lineHeight: 0.95,
							color: C.yellow,
							textShadow: '0 10px 40px rgba(0,0,0,0.6)',
							transform: `scale(${1 + f / 1200})`,
						}}
					>
						{scene.line1 ?? `EP ${scene.episode}`}
					</div>
				</Pop>
				<Pop delay={10}>
					<Chip bg={C.orange} size={40}>
						Chapter {scene.chapter} · {scene.chapterTitle}
					</Chip>
				</Pop>
				<Pop delay={16}>
					<Headline size={scene.title && scene.title.length > 22 ? 76 : 92}>{scene.title}</Headline>
				</Pop>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/* "Previously" recap over the last episode's art. */
export const EpPrev: React.FC<{scene: Scene; durationInFrames: number}> = ({scene, durationInFrames}) => (
	<AbsoluteFill>
		<Illustration src={scene.image!} durationInFrames={durationInFrames} grey={0.75} dim={0.25} />
		<div style={{position: 'absolute', top: 220, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
			<Pop>
				<Chip bg={C.white} color={C.tealDeep} size={50}>
					Previously
				</Chip>
			</Pop>
		</div>
	</AbsoluteFill>
);

/* Cliffhanger: next episode. */
export const EpNext: React.FC<{scene: Scene; durationInFrames: number}> = ({scene, durationInFrames}) => (
	<AbsoluteFill>
		<Illustration src={scene.image!} durationInFrames={durationInFrames} dim={0.55} blur={6} />
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', padding: '0 70px', gap: 36}}>
			<Pop>
				<Chip bg={C.red} size={52}>
					Next episode
				</Chip>
			</Pop>
			<Pop delay={6}>
				<div style={{fontFamily, fontWeight: 900, fontSize: 150, color: C.yellow, textShadow: '0 10px 40px rgba(0,0,0,0.6)'}}>
					{scene.line1 ?? `EP ${(scene.episode ?? 0) + 1}`}
				</div>
			</Pop>
			<Pop delay={12}>
				<Headline size={86}>{scene.title}</Headline>
			</Pop>
			<Pop delay={20}>
				<div style={{fontFamily, fontWeight: 800, fontSize: 40, color: C.lightBlue, textAlign: 'center'}}>
					Follow so you don't miss it
				</div>
			</Pop>
		</AbsoluteFill>
	</AbsoluteFill>
);

/* Banner shown under the quiz in episodes. */
export const InAppBanner: React.FC = () => (
	<div style={{position: 'absolute', bottom: 170, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
		<Pop delay={10}>
			<div
				style={{
					display: 'inline-block',
					whiteSpace: 'nowrap',
					background: C.yellow,
					color: C.tealDeep,
					fontFamily,
					fontWeight: 900,
					fontSize: 36,
					padding: '18px 34px',
					borderRadius: 999,
					boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
				}}
			>
				This exact question is on the Prep50 app
			</div>
		</Pop>
	</div>
);
