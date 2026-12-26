import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, fontFamily} from './brand';
import {Scene} from './types';
import {Icon3D} from './media';
import {EpNext, EpOpen, EpPrev, IllBeat, InAppBanner} from './episode';
import {Chip, Cover, Headline, LogoOutro, Pop, SlideIn, usePop} from './components';

const LEKKI = 'img/lekki-headmaster.jpg';
const WINGS = 'img/wounds-to-wings.jpg';

const Stage: React.FC<{children: React.ReactNode; top?: number}> = ({children, top = 300}) => (
	<AbsoluteFill style={{alignItems: 'center', paddingTop: top}}>{children}</AbsoluteFill>
);

const Stamp: React.FC<{text: string; color?: string; delay?: number; rotate?: number}> = ({
	text,
	color = C.red,
	delay = 0,
	rotate = -14,
}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const p = spring({frame: f - delay, fps, config: {damping: 8, mass: 0.6}});
	return (
		<div
			style={{
				transform: `rotate(${rotate}deg) scale(${interpolate(p, [0, 1], [3, 1])})`,
				opacity: Math.min(1, p * 2),
				border: `14px solid ${color}`,
				color,
				fontFamily,
				fontWeight: 900,
				fontSize: text.length > 12 ? 80 : text.length > 8 ? 96 : 110,
				whiteSpace: 'nowrap',
				padding: '10px 40px',
				borderRadius: 24,
				background: 'rgba(255,255,255,0.92)',
				letterSpacing: 4,
			}}
		>
			{text}
		</div>
	);
};

const Shake: React.FC<{children: React.ReactNode; at?: number}> = ({children, at = 0}) => {
	const f = useCurrentFrame() - at;
	const amt = f >= 0 && f < 12 ? (12 - f) * 2.2 : 0;
	return <div style={{transform: `translate(${Math.sin(f * 2.3) * amt}px, ${Math.cos(f * 3.1) * amt}px)`}}>{children}</div>;
};

/* ======================= novel-switch ======================= */

const Lekki: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<Stage>
			<Pop>
				<Chip bg={C.yellow} color={C.tealDeep}>
					JAMB UTME Candidates
				</Chip>
			</Pop>
			<div style={{marginTop: 60, transform: `scale(${1 + f / 900})`}}>
				<Pop delay={4}>
					<Cover src={LEKKI} width={640} rotate={-3} />
				</Pop>
			</div>
		</Stage>
	);
};

const LekkiX: React.FC = () => (
	<Stage>
		<Shake at={4}>
			<div style={{position: 'relative', marginTop: 110}}>
				<Cover src={LEKKI} width={640} rotate={-3} grey={0.9} />
				<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
					<Stamp text="OLD BOOK" delay={4} />
				</AbsoluteFill>
			</div>
		</Shake>
	</Stage>
);

const Wings: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<Stage top={200}>
			<Pop>
				<Chip bg={C.red}>New JAMB Novel • 2027 UTME</Chip>
			</Pop>
			<div style={{marginTop: 50, transform: `translateY(${Math.sin(f / 15) * 10}px)`}}>
				<Pop delay={6} from={0}>
					<Cover src={WINGS} width={520} glow="rgba(250,194,45,0.55)" />
				</Pop>
			</div>
			<Pop delay={20}>
				<Headline size={70} style={{marginTop: 40}}>
					by Samuel Adekoya
				</Headline>
			</Pop>
		</Stage>
	);
};

const Mark: React.FC<{ok: boolean; delay: number}> = ({ok, delay}) => {
	const p = usePop(delay, 8);
	return (
		<div
			style={{
				position: 'absolute',
				bottom: -40,
				right: -30,
				width: 150,
				height: 150,
				borderRadius: '50%',
				background: ok ? C.green : C.red,
				color: C.white,
				fontFamily,
				fontWeight: 900,
				fontSize: 100,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				transform: `scale(${p})`,
				boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
			}}
		>
			{ok ? '✓' : '✕'}
		</div>
	);
};

const Versus: React.FC = () => (
	<Stage top={300}>
		<div style={{display: 'flex', alignItems: 'center', gap: 70}}>
			<SlideIn dir={-1}>
				<div style={{position: 'relative'}}>
					<Cover src={LEKKI} width={360} grey={0.9} />
					<Mark ok={false} delay={14} />
				</div>
			</SlideIn>
			<SlideIn dir={1} delay={6}>
				<div style={{position: 'relative'}}>
					<Cover src={WINGS} width={400} glow="rgba(250,194,45,0.5)" />
					<Mark ok delay={22} />
				</div>
			</SlideIn>
		</div>
		<Pop delay={30} style={{marginTop: 90}}>
			<Chip bg={C.yellow} color={C.tealDeep} size={46}>
				Use of English • Novel Questions
			</Chip>
		</Pop>
	</Stage>
);

const Plot: React.FC = () => (
	<Stage top={260}>
		<Pop>
			<div
				style={{
					background: C.white,
					borderRadius: 36,
					padding: '40px 60px',
					textAlign: 'center',
					boxShadow: '0 20px 50px rgba(0,0,0,0.35)',
				}}
			>
				<div style={{fontFamily, fontWeight: 900, fontSize: 190, color: C.teal, lineHeight: 1}}>8 A's</div>
				<div style={{fontFamily, fontWeight: 800, fontSize: 56, color: C.navy}}>in WAEC</div>
			</div>
		</Pop>
		<Pop delay={45} style={{marginTop: 70}}>
			<Chip bg={C.red} size={56}>
				Then everything changed
			</Chip>
		</Pop>
		<Pop delay={60} style={{marginTop: 50}}>
			<Cover src={WINGS} width={250} rotate={4} />
		</Pop>
	</Stage>
);

const FEATURES = ['Chapter summaries', 'Story time', 'JAMB-style questions'];
const FEATURE_ICONS = ['books', 'video-camera', 'hundred'];
const Features: React.FC = () => (
	<Stage top={330}>
		{FEATURES.map((t, i) => (
			<SlideIn key={t} delay={20 + i * 22} dir={i % 2 ? -1 : 1} style={{marginBottom: 40}}>
				<div
					style={{
						display: 'flex',
						alignItems: 'center',
						gap: 30,
						width: 860,
						background: C.white,
						borderRadius: 30,
						padding: '34px 44px',
						boxShadow: '0 16px 40px rgba(0,0,0,0.3)',
					}}
				>
					<Icon3D name={FEATURE_ICONS[i]} size={110} delay={20 + i * 22} float={false} />
					<div style={{fontFamily, fontWeight: 800, fontSize: 60, color: C.tealDeep}}>{t}</div>
				</div>
			</SlideIn>
		))}
	</Stage>
);

/* ======================= story-ch01 ======================= */

const Title: React.FC = () => (
	<Stage top={220}>
		<Pop>
			<Chip bg={C.orange} size={60}>
				Story Time
			</Chip>
		</Pop>
		<Pop delay={8} style={{marginTop: 50}}>
			<Cover src={WINGS} width={430} glow="rgba(250,194,45,0.5)" />
		</Pop>
		<Pop delay={18} style={{marginTop: 40}}>
			<Headline size={64}>Chapter 1: Reality Check</Headline>
		</Pop>
	</Stage>
);

const Dumbbell = () => (
	<svg width="170" height="170" viewBox="0 0 100 100">
		<rect x="8" y="30" width="14" height="40" rx="4" fill="#fff" />
		<rect x="22" y="22" width="12" height="56" rx="4" fill="#fff" />
		<rect x="34" y="45" width="32" height="10" rx="3" fill="#fff" />
		<rect x="66" y="22" width="12" height="56" rx="4" fill="#fff" />
		<rect x="78" y="30" width="14" height="40" rx="4" fill="#fff" />
	</svg>
);
const Block = () => (
	<svg width="160" height="160" viewBox="0 0 100 100">
		<polygon points="50,12 88,32 50,52 12,32" fill="#fff" />
		<polygon points="12,32 50,52 50,92 12,72" fill="rgba(255,255,255,0.75)" />
		<polygon points="88,32 50,52 50,92 88,72" fill="rgba(255,255,255,0.5)" />
	</svg>
);
const ICONS: Record<string, React.ReactNode> = {Agbara: <Dumbbell />, Ara: <Block />};

const Person: React.FC<{name: string; color: string; line?: string; delay?: number; dim?: boolean}> = ({
	name,
	color,
	line,
	delay = 0,
	dim,
}) => (
	<Pop delay={delay}>
		<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: dim ? 0.45 : 1}}>
			<div
				style={{
					width: 260,
					height: 260,
					borderRadius: '50%',
					background: color,
					border: `10px solid ${C.white}`,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					fontFamily,
					fontWeight: 900,
					fontSize: 130,
					color: C.white,
					boxShadow: '0 20px 40px rgba(0,0,0,0.35)',
				}}
			>
				{ICONS[name] ?? name[0]}
			</div>
			<div style={{fontFamily, fontWeight: 900, fontSize: 70, color: C.white, marginTop: 20}}>{name}</div>
			{line ? (
				<div
					style={{
						marginTop: 24,
						background: C.white,
						color: C.tealDeep,
						fontFamily,
						fontWeight: 800,
						fontSize: 50,
						padding: '22px 36px',
						borderRadius: 28,
						maxWidth: 820,
						textAlign: 'center',
					}}
				>
					“{line}”
				</div>
			) : null}
		</div>
	</Pop>
);

const Setup: React.FC = () => (
	<Stage top={240}>
		<Pop>
			<Headline size={120}>
				10 BLOCKS
				<br />
				<span style={{color: C.yellow}}>10 DAYS</span>
			</Headline>
		</Pop>
		<div style={{display: 'flex', gap: 120, marginTop: 70}}>
			<Person name="Agbara" color={C.red} delay={30} />
			<Person name="Ara" color={C.orange} delay={42} />
		</div>
	</Stage>
);

const Agbara: React.FC = () => (
	<Stage top={300}>
		<Person name="Agbara" color={C.red} line="I'm powerful. 2 days is enough." />
		<Pop delay={60} style={{marginTop: 50}}>
			<Chip bg={C.navy}>Days 1–8: at the gym</Chip>
		</Pop>
	</Stage>
);

const Ara: React.FC = () => (
	<Stage top={300}>
		<Person name="Ara" color={C.orange} line="I'm disciplined. 1 block a day." />
	</Stage>
);

const Blocks: React.FC<{filled: number; color: string; label: string; delay?: number; fail?: boolean}> = ({
	filled,
	color,
	label,
	delay = 0,
	fail,
}) => {
	const f = useCurrentFrame();
	return (
		<div style={{display: 'flex', alignItems: 'center', gap: 24, marginBottom: 50}}>
			<div style={{fontFamily, fontWeight: 900, fontSize: 52, color: C.white, width: 230, textAlign: 'right'}}>{label}</div>
			<div style={{display: 'flex', gap: 10}}>
				{Array.from({length: 10}).map((_, i) => {
					const on = f - delay > i * 6 && i < filled;
					const broken = fail && i >= 5 && on;
					return (
						<div
							key={i}
							style={{
								width: 62,
								height: 62,
								borderRadius: 10,
								background: on ? (broken ? 'rgba(237,51,56,0.35)' : color) : 'rgba(255,255,255,0.15)',
								border: broken ? `4px dashed ${C.red}` : '4px solid rgba(255,255,255,0.25)',
								transform: on ? 'scale(1)' : 'scale(0.85)',
							}}
						/>
					);
				})}
			</div>
		</div>
	);
};

const Day9: React.FC = () => (
	<Stage top={330}>
		<Pop>
			<Chip bg={C.yellow} color={C.tealDeep} size={52}>
				Day 9 → Day 10
			</Chip>
		</Pop>
		<div style={{marginTop: 80}}>
			<Blocks label="Ara" filled={10} color={C.orange} delay={10} />
			<Blocks label="Agbara" filled={10} color={C.red} delay={60} fail />
		</div>
		<Pop delay={150}>
			<Chip bg={C.red} size={50}>
				Strength failed halfway
			</Chip>
		</Pop>
	</Stage>
);

const Reward: React.FC = () => (
	<Stage top={330}>
		<div style={{display: 'flex', gap: 80}}>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40}}>
				<Person name="Ara" color={C.orange} />
				<Stamp text="PAID" color={C.green} delay={20} rotate={-8} />
			</div>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40}}>
				<Person name="Agbara" color={C.red} dim />
				<Stamp text="LATE" delay={70} rotate={8} />
			</div>
		</div>
	</Stage>
);

const Twist: React.FC = () => (
	<Stage top={300}>
		<Stamp text="DOUBLE PAY" color={C.orange} rotate={-6} />
		<Pop delay={20} style={{marginTop: 70}}>
			<Headline size={72}>for just 2 blocks</Headline>
		</Pop>
		<div style={{display: 'flex', gap: 80, marginTop: 60}}>
			<Person name="Agbara" color={C.red} dim delay={80} />
			<Person name="Ara" color={C.orange} delay={150} />
		</div>
	</Stage>
);

const Lesson: React.FC = () => (
	<Stage top={360}>
		<Pop>
			<div
				style={{
					background: C.white,
					borderRadius: 40,
					padding: '60px 70px',
					width: 900,
					boxShadow: '0 20px 60px rgba(0,0,0,0.35)',
					borderLeft: `24px solid ${C.orange}`,
				}}
			>
				<div style={{fontFamily, fontWeight: 900, fontSize: 70, color: C.tealDeep, lineHeight: 1.15}}>
					“Hard work is doing the right thing at the right time.”
				</div>
				<div style={{fontFamily, fontWeight: 700, fontSize: 40, color: C.teal, marginTop: 30}}>— Ade's father</div>
			</div>
		</Pop>
	</Stage>
);

const AGBARA_QUIZ = {
	question: "In the story told by Ade's father, who moved one block each day?",
	options: {A: 'Agbara', B: 'Jerry', C: 'Ara', D: 'Uncle Deji'},
	answer: 'C',
};

type Quiz = NonNullable<Scene['quiz']>;

export const QuizCard: React.FC<{quiz: Quiz; reveal: boolean; countdownFrom?: number; label?: string; labelBg?: string; top?: number; noComment?: boolean}> = ({
	quiz,
	reveal,
	countdownFrom,
	label = 'Likely JAMB Question',
	labelBg = C.red,
	top = 220,
	noComment,
}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const secsLeft = countdownFrom !== undefined ? Math.ceil((countdownFrom - f) / fps) : null;
	const long = quiz.question.length > 80 || Object.values(quiz.options).some((o) => o.length > 22);
	return (
		<Stage top={top}>
			<Chip bg={labelBg} size={46}>
				{label}
			</Chip>
			<div
				style={{
					marginTop: 40,
					background: C.white,
					borderRadius: 36,
					padding: '46px 50px',
					width: 960,
					boxShadow: '0 20px 60px rgba(0,0,0,0.35)',
				}}
			>
				<div style={{fontFamily, fontWeight: 800, fontSize: long ? 46 : 54, color: C.tealDeep, lineHeight: 1.2}}>
					{quiz.question}
				</div>
				<div style={{marginTop: 36}}>
					{Object.entries(quiz.options).map(([k, v], i) => {
						const correct = reveal && k === quiz.answer;
						const wrong = reveal && k !== quiz.answer;
						return (
							<SlideIn key={k} delay={reveal ? 0 : 10 + i * 8} style={{marginBottom: 20}}>
								<div
									style={{
										display: 'flex',
										alignItems: 'center',
										gap: 26,
										padding: '20px 26px',
										borderRadius: 22,
										background: correct ? C.green : 'rgba(14,119,122,0.1)',
										opacity: wrong ? 0.4 : 1,
										transform: correct ? `scale(${1 + Math.sin(f / 5) * 0.02})` : undefined,
									}}
								>
									<div
										style={{
											flexShrink: 0,
											width: 74,
											height: 74,
											borderRadius: '50%',
											background: correct ? C.white : C.teal,
											color: correct ? C.green : C.white,
											fontFamily,
											fontWeight: 900,
											fontSize: 44,
											display: 'flex',
											alignItems: 'center',
											justifyContent: 'center',
										}}
									>
										{k}
									</div>
									<div style={{fontFamily, fontWeight: 800, fontSize: long ? 42 : 52, lineHeight: 1.15, color: correct ? C.white : C.tealDeep}}>
										{v}
									</div>
								</div>
							</SlideIn>
						);
					})}
				</div>
			</div>
			{secsLeft !== null && secsLeft > 0 && secsLeft <= 3 ? (
				<div
					key={secsLeft}
					style={{
						marginTop: 50,
						width: 200,
						height: 200,
						borderRadius: '50%',
						background: C.yellow,
						color: C.tealDeep,
						fontFamily,
						fontWeight: 900,
						fontSize: 130,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						boxShadow: '0 10px 40px rgba(0,0,0,0.4)',
					}}
				>
					{secsLeft}
				</div>
			) : null}
			{secsLeft !== null && secsLeft > 3 && !noComment ? (
				<Pop delay={50} style={{marginTop: 50}}>
					<Chip bg={C.orange} size={44}>
						Comment your answer!
					</Chip>
				</Pop>
			) : null}
		</Stage>
	);
};

/* ======================= story-time template ======================= */

export const ChapterBadge: React.FC<{n: number; title: string; episode?: number}> = ({n, episode}) => (
	<div
		style={{
			position: 'absolute',
			top: 92,
			left: 50,
			display: 'flex',
			alignItems: 'center',
			gap: 16,
			background: 'rgba(0,0,0,0.28)',
			borderRadius: 40,
			padding: '12px 26px 12px 14px',
		}}
	>
		<Img src={staticFile(WINGS)} style={{width: 44, borderRadius: 6}} />
		<div style={{fontFamily, fontWeight: 800, fontSize: 30, color: C.white}}>
			Wounds to Wings · {episode ? `Ep ${episode} · ` : ''}Ch {n}
		</div>
	</div>
);

const StoryHook: React.FC<{scene: Scene}> = ({scene}) => {
	const f = useCurrentFrame();
	return (
		<Stage top={250}>
			<Pop>
				<Chip bg={C.orange} size={56}>
					Story Time
				</Chip>
			</Pop>
			<div style={{position: 'relative', marginTop: 50, transform: `translateY(${Math.sin(f / 15) * 10}px) rotate(-3deg)`}}>
				<Pop delay={6} from={0}>
					<Cover src={WINGS} width={400} glow="rgba(250,194,45,0.5)" />
				</Pop>
				{scene.icon ? (
					<Icon3D name={scene.icon} size={210} delay={14} style={{position: 'absolute', right: -120, bottom: -60}} />
				) : null}
			</div>
			<Pop delay={16} style={{marginTop: 50, padding: '0 70px'}}>
				<Headline size={72} color={C.yellow}>
					{scene.card}
				</Headline>
			</Pop>
		</Stage>
	);
};

const ACCENTS = [C.red, C.orange, C.yellow, C.lightBlue, C.red];

const Beat: React.FC<{scene: Scene}> = ({scene}) => {
	const f = useCurrentFrame();
	const accent = ACCENTS[(scene.beat ?? 0) % ACCENTS.length];
	const card = scene.card ?? '';
	const step = scene.icon ? (
		<div style={{marginBottom: 40}}>
			<Icon3D name={scene.icon} size={290} delay={2} glow={`${accent}55`} />
		</div>
	) : (
		<div style={{height: 60}} />
	);
	if (scene.style === 'stamp') {
		return (
			<Stage top={250}>
				{step}
				<Shake at={6}>
					<div style={{marginTop: 80}}>
						<Stamp text={card} delay={6} color={C.red} rotate={-8} />
					</div>
				</Shake>
			</Stage>
		);
	}
	if (scene.style === 'big') {
		return (
			<Stage top={250}>
				{step}
				<Pop delay={4} style={{padding: '0 60px'}}>
					<Headline size={card.length > 14 ? 110 : 170} style={{transform: `scale(${1 + f / 1500})`}}>
						{card}
					</Headline>
				</Pop>
				<div style={{width: 260, height: 16, borderRadius: 8, background: accent, marginTop: 40}} />
			</Stage>
		);
	}
	if (scene.style === 'quote') {
		return (
			<Stage top={250}>
				{step}
				<Pop delay={4}>
					<div
						style={{
							position: 'relative',
							background: C.white,
							borderRadius: 40,
							padding: '70px 64px 50px',
							width: 900,
							boxShadow: '0 20px 60px rgba(0,0,0,0.35)',
						}}
					>
						<div
							style={{
								position: 'absolute',
								top: -70,
								left: 40,
								fontFamily: 'Georgia, serif',
								fontSize: 220,
								color: accent === C.yellow || accent === C.lightBlue ? C.orange : accent,
								lineHeight: 1,
							}}
						>
							“
						</div>
						<div style={{fontFamily, fontWeight: 900, fontSize: card.length > 50 ? 56 : 72, color: C.tealDeep, lineHeight: 1.15}}>
							{card}
						</div>
						{scene.speaker ? (
							<div style={{fontFamily, fontWeight: 700, fontSize: 40, color: C.teal, marginTop: 30}}>— {scene.speaker}</div>
						) : null}
					</div>
				</Pop>
			</Stage>
		);
	}
	// 'card'
	return (
		<Stage top={250}>
			{step}
			<SlideIn delay={4} dir={(scene.beat ?? 0) % 2 ? -1 : 1}>
				<div
					style={{
						background: C.white,
						borderRadius: 36,
						padding: '56px 60px',
						width: 880,
						borderLeft: `26px solid ${accent}`,
						boxShadow: '0 20px 60px rgba(0,0,0,0.35)',
					}}
				>
					<div style={{fontFamily, fontWeight: 900, fontSize: 78, color: C.tealDeep, lineHeight: 1.1}}>{card}</div>
				</div>
			</SlideIn>
		</Stage>
	);
};

/* ======================= registry ======================= */

type SceneProps = {durationInFrames: number; video: string; scene: Scene};

export const SCENES: Record<string, React.FC<SceneProps>> = {
	lekki: Lekki,
	'lekki-x': LekkiX,
	wings: Wings,
	versus: Versus,
	plot: Plot,
	features: Features,
	title: Title,
	setup: Setup,
	agbara: Agbara,
	ara: Ara,
	day9: Day9,
	reward: Reward,
	twist: Twist,
	lesson: Lesson,
	question: ({durationInFrames}) => <QuizCard quiz={AGBARA_QUIZ} reveal={false} countdownFrom={durationInFrames - 6} />,
	answer: () => <QuizCard quiz={AGBARA_QUIZ} reveal />,
	'story-hook': StoryHook,
	beat: Beat,
	'quiz-q': ({durationInFrames, scene}) => <QuizCard quiz={scene.quiz!} reveal={false} countdownFrom={durationInFrames - 6} />,
	'quiz-a': ({scene}) => <QuizCard quiz={scene.quiz!} reveal />,
	'ep-open': EpOpen,
	'ep-prev': EpPrev,
	'ill-beat': IllBeat,
	'ep-next': EpNext,
	'ep-quiz-q': ({durationInFrames, scene}) => (
		<>
			<QuizCard quiz={scene.quiz!} reveal={false} countdownFrom={durationInFrames - 6} />
			{scene.inApp === false ? null : <InAppBanner />}
		</>
	),
	'ep-quiz-a': ({scene}) => (
		<>
			<QuizCard quiz={scene.quiz!} reveal />
			{scene.inApp === false ? null : <InAppBanner />}
		</>
	),
	cta: ({video, scene}) =>
		video === 'novel-switch' ? (
			<LogoOutro line1="Download Prep50 today" line2="Link in bio" />
		) : (
			<LogoOutro line1={scene.line1 ?? '25 questions per chapter'} line2={scene.line2 ?? 'Download Prep50'} />
		),
};

// Scenes whose on-screen text already carries the words — no captions.
export const SELF_ICON = new Set(['beat', 'story-hook', 'features', 'ill-beat', 'ep-open', 'ep-prev', 'ep-next']);

export const NO_CAPTIONS = new Set(['question', 'answer', 'quiz-q', 'quiz-a', 'cta', 'ep-open', 'ep-next', 'ep-quiz-q', 'ep-quiz-a', 'qt-open', 'qt-q', 'qt-a', 'qt-end']);
