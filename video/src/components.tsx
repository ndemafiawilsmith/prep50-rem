import React from 'react';
import {
	AbsoluteFill,
	Img,
	interpolate,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import {C, fontFamily} from './brand';
import {Word} from './types';

/* ---------- background ---------- */
export const Background: React.FC = () => {
	const f = useCurrentFrame();
	const drift = (i: number) => Math.sin(f / (40 + i * 13) + i) * 40;
	const dots = [
		{x: 120, y: 260, r: 90, c: C.red, o: 0.18},
		{x: 960, y: 420, r: 60, c: C.orange, o: 0.2},
		{x: 900, y: 1500, r: 140, c: C.red, o: 0.12},
		{x: 160, y: 1650, r: 50, c: C.yellow, o: 0.25},
		{x: 540, y: 980, r: 420, c: C.teal, o: 0.35},
	];
	return (
		<AbsoluteFill
			style={{
				background: `radial-gradient(circle at 50% 35%, ${C.teal} 0%, ${C.tealDark} 55%, ${C.tealDeep} 100%)`,
			}}
		>
			{dots.map((d, i) => (
				<div
					key={i}
					style={{
						position: 'absolute',
						left: d.x - d.r + drift(i),
						top: d.y - d.r + drift(i + 3),
						width: d.r * 2,
						height: d.r * 2,
						borderRadius: '50%',
						background: d.c,
						opacity: d.o,
						filter: 'blur(2px)',
					}}
				/>
			))}
		</AbsoluteFill>
	);
};

/* ---------- small persistent logo ---------- */
export const Watermark: React.FC = () => (
	<Img
		src={staticFile('img/logo.png')}
		style={{position: 'absolute', top: 70, right: 50, width: 150, opacity: 0.95}}
	/>
);

export const ProgressBar: React.FC = () => {
	const f = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	return (
		<div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 12, background: 'rgba(255,255,255,0.15)'}}>
			<div
				style={{
					height: '100%',
					width: `${(f / durationInFrames) * 100}%`,
					background: `linear-gradient(90deg, ${C.orange}, ${C.red})`,
				}}
			/>
		</div>
	);
};

/* ---------- animation helpers ---------- */
export const usePop = (delay = 0, damping = 12) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	return spring({frame: f - delay, fps, config: {damping, mass: 0.7}});
};

export const Pop: React.FC<{delay?: number; children: React.ReactNode; from?: number; style?: React.CSSProperties}> = ({
	delay = 0,
	children,
	from = 0.4,
	style,
}) => {
	const p = usePop(delay);
	return (
		<div style={{transform: `scale(${from + (1 - from) * p})`, opacity: Math.min(1, p * 1.5), ...style}}>
			{children}
		</div>
	);
};

export const SlideIn: React.FC<{delay?: number; dir?: 1 | -1; children: React.ReactNode; style?: React.CSSProperties}> = ({
	delay = 0,
	dir = 1,
	children,
	style,
}) => {
	const p = usePop(delay, 15);
	return (
		<div style={{transform: `translateX(${(1 - p) * 700 * dir}px)`, opacity: p, ...style}}>{children}</div>
	);
};

/* ---------- text pieces ---------- */
export const Chip: React.FC<{children: React.ReactNode; bg?: string; color?: string; size?: number}> = ({
	children,
	bg = C.red,
	color = C.white,
	size = 40,
}) => (
	<div
		style={{
			display: 'inline-block',
			background: bg,
			color,
			fontFamily,
			fontWeight: 900,
			fontSize: size,
			padding: `${size * 0.3}px ${size * 0.7}px`,
			borderRadius: size,
			letterSpacing: 2,
			textTransform: 'uppercase',
			boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
		}}
	>
		{children}
	</div>
);

export const Headline: React.FC<{children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties}> = ({
	children,
	size = 96,
	color = C.white,
	style,
}) => (
	<div
		style={{
			fontFamily,
			fontWeight: 900,
			fontSize: size,
			lineHeight: 1.05,
			color,
			textAlign: 'center',
			textShadow: '0 6px 24px rgba(0,0,0,0.35)',
			...style,
		}}
	>
		{children}
	</div>
);

export const Cover: React.FC<{src: string; width: number; grey?: number; rotate?: number; glow?: string}> = ({
	src,
	width,
	grey = 0,
	rotate = 0,
	glow,
}) => (
	<Img
		src={staticFile(src)}
		style={{
			width,
			borderRadius: 18,
			transform: `rotate(${rotate}deg)`,
			filter: `grayscale(${grey}) brightness(${1 - grey * 0.35})`,
			boxShadow: glow ? `0 0 80px 10px ${glow}, 0 30px 60px rgba(0,0,0,0.5)` : '0 30px 60px rgba(0,0,0,0.5)',
		}}
	/>
);

/* ---------- captions ---------- */
const NUMBER_WORDS: [RegExp, string][] = [
	[/^twenty-five$/i, '25'],
	[/^twenty-seven\.?$/i, '2027'],
];

// Merge "twenty twenty-seven." → "2027." and similar so captions show digits.
export const normaliseWords = (words: Word[]): Word[] => {
	const out: Word[] = [];
	for (let i = 0; i < words.length; i++) {
		const w = words[i];
		const next = words[i + 1];
		if (/^twenty$/i.test(w.word) && next && /^twenty-seven/i.test(next.word)) {
			out.push({word: next.word.replace(/twenty-seven/i, '2027'), start: w.start, end: next.end});
			i++;
			continue;
		}
		let word = w.word;
		for (const [re, rep] of NUMBER_WORDS) {
			const core = word.replace(/[.,!?]$/, '');
			if (re.test(core)) word = word.replace(core, rep);
		}
		out.push({...w, word});
	}
	return out;
};

export const Captions: React.FC<{words: Word[]; top?: number}> = ({words, top = 1330}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = f / fps;
	const ws = normaliseWords(words);
	// chunk into groups of up to 4 words, breaking after punctuation
	const chunks: Word[][] = [];
	let cur: Word[] = [];
	ws.forEach((w) => {
		cur.push(w);
		if (cur.length >= 4 || /[.,!?]$/.test(w.word)) {
			chunks.push(cur);
			cur = [];
		}
	});
	if (cur.length) chunks.push(cur);
	const active =
		chunks.find((c, i) => t >= c[0].start - 0.05 && (i === chunks.length - 1 || t < chunks[i + 1][0].start - 0.05)) ??
		(t < (chunks[0]?.[0].start ?? 0) ? null : chunks[chunks.length - 1]);
	if (!active) return null;
	const chunkStart = active[0].start;
	const p = spring({frame: f - Math.round(chunkStart * fps), fps, config: {damping: 14, mass: 0.5}});
	return (
		<div
			style={{
				position: 'absolute',
				top,
				left: 60,
				right: 60,
				display: 'flex',
				flexWrap: 'wrap',
				justifyContent: 'center',
				gap: '0 22px',
				transform: `scale(${0.85 + 0.15 * p})`,
			}}
		>
			{active.map((w, i) => {
				const on = t >= w.start - 0.03;
				const speaking = on && t < w.end + 0.05;
				return (
					<span
						key={i}
						style={{
							fontFamily,
							fontWeight: 900,
							fontSize: 84,
							textTransform: 'uppercase',
							color: speaking ? C.yellow : C.white,
							opacity: on ? 1 : 0.45,
							WebkitTextStroke: '3px rgba(0,0,0,0.55)',
							paintOrder: 'stroke fill',
							textShadow: '0 8px 20px rgba(0,0,0,0.6)',
						}}
					>
						{w.word}
					</span>
				);
			})}
		</div>
	);
};

/* ---------- animated logo outro ---------- */
export const LogoOutro: React.FC<{line1: string; line2?: string}> = ({line1, line2}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const p = spring({frame: f, fps, config: {damping: 9, mass: 0.9}});
	const rot = interpolate(p, [0, 1], [-200, 0]);
	const pulse = 1 + Math.sin(f / 6) * 0.02 * Math.min(1, f / 30);
	const bubbles = [C.red, C.orange, C.yellow, C.lightBlue, C.red, C.navy, C.orange, C.red];
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
			{/* expanding rings */}
			{[0, 12, 24].map((d) => {
				const r = interpolate((f - d) % 45, [0, 45], [0, 1], {extrapolateLeft: 'clamp'});
				return (
					<div
						key={d}
						style={{
							position: 'absolute',
							top: 620 - 300 * (1 + r),
							width: 600 * (1 + r),
							height: 600 * (1 + r),
							borderRadius: '50%',
							border: `8px solid ${C.white}`,
							opacity: f > d ? 0.35 * (1 - r) : 0,
						}}
					/>
				);
			})}
			{/* bubbles bursting out */}
			{bubbles.map((c, i) => {
				const a = (i / bubbles.length) * Math.PI * 2 + 0.4;
				const bp = spring({frame: f - 8 - i * 2, fps, config: {damping: 10}});
				const dist = 330 + (i % 3) * 40;
				const size = 40 + (i % 3) * 30;
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: 540 + Math.cos(a) * dist * bp - size / 2,
							top: 620 + Math.sin(a) * dist * bp - size / 2 + Math.sin(f / 10 + i) * 10,
							width: size,
							height: size,
							borderRadius: '50%',
							background: c,
							opacity: bp,
						}}
					/>
				);
			})}
			<Img
				src={staticFile('img/logo.png')}
				style={{
					position: 'absolute',
					top: 620 - 330,
					width: 660,
					transform: `scale(${p * pulse}) rotate(${rot}deg)`,
					filter: 'drop-shadow(0 30px 50px rgba(0,0,0,0.45))',
				}}
			/>
			<div style={{position: 'absolute', top: 1060, width: '100%', textAlign: 'center'}}>
				<Pop delay={18}>
					<Headline size={92}>{line1}</Headline>
				</Pop>
				{line2 ? (
					<Pop delay={28} style={{marginTop: 30}}>
						<Chip bg={C.orange} size={52}>
							{line2}
						</Chip>
					</Pop>
				) : null}
			</div>
		</AbsoluteFill>
	);
};
