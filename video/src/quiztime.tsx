import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, fontFamily} from './brand';
import {Chip, Headline, Pop, SlideIn} from './components';
import {Illustration} from './episode';
import {QuizCard} from './scenes';
import {Scene} from './types';

/* ---------- shared bits ---------- */

/* Score dots: one per question; done = filled, current = pulsing ring. */
const ScoreDots: React.FC<{n: number; total: number; done: boolean}> = ({n, total, done}) => {
	const f = useCurrentFrame();
	return (
		<div style={{position: 'absolute', top: 168, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 18}}>
			{Array.from({length: total}, (_, i) => {
				const idx = i + 1;
				const filled = idx < n || (idx === n && done);
				const current = idx === n && !done;
				return (
					<div
						key={i}
						style={{
							width: 46,
							height: 46,
							borderRadius: '50%',
							background: filled ? C.green : current ? C.yellow : 'rgba(255,255,255,0.18)',
							border: `4px solid ${current ? C.white : 'rgba(255,255,255,0.35)'}`,
							transform: current ? `scale(${1 + Math.sin(f / 6) * 0.08})` : undefined,
							fontFamily,
							fontWeight: 900,
							fontSize: 24,
							color: filled ? C.white : C.tealDeep,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
						}}
					>
						{filled ? '✓' : idx}
					</div>
				);
			})}
		</div>
	);
};

/* ---------- scenes ---------- */

/* Opener: "QUESTION TIME" + fan of the three episodes' art. */
export const QtOpen: React.FC<{scene: Scene; durationInFrames: number}> = ({scene}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const imgs = scene.images ?? [];
	const eps = scene.episodes ?? [];
	const first = eps[0];
	const last = eps[eps.length - 1];
	return (
		<AbsoluteFill style={{alignItems: 'center', paddingTop: 230}}>
			<Pop>
				<Chip bg={C.red} size={46}>
					Wounds to Wings
				</Chip>
			</Pop>
			<Pop delay={4} style={{marginTop: 30}}>
				<div style={{fontFamily, fontWeight: 900, fontSize: 150, lineHeight: 0.92, color: C.yellow, textAlign: 'center', textShadow: '0 10px 40px rgba(0,0,0,0.5)'}}>
					QUESTION
					<br />
					TIME
				</div>
			</Pop>
			<div style={{position: 'relative', width: 1000, height: 560, marginTop: 60}}>
				{imgs.map((src, i) => {
					const p = spring({frame: f - (10 + i * 6), fps, config: {damping: 12}});
					const rot = (i - (imgs.length - 1) / 2) * 9;
					const x = (i - (imgs.length - 1) / 2) * 270;
					return (
						<div
							key={src}
							style={{
								position: 'absolute',
								left: 500 - 170 + x,
								top: Math.abs(i - (imgs.length - 1) / 2) * 30,
								width: 340,
								transform: `rotate(${rot}deg) scale(${p}) translateY(${Math.sin((f + i * 20) / 18) * 8}px)`,
								borderRadius: 24,
								overflow: 'hidden',
								border: `8px solid ${C.white}`,
								boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
								background: C.white,
							}}
						>
							<Img src={staticFile(src)} style={{width: '100%', height: 420, objectFit: 'cover', display: 'block'}} />
							<div style={{fontFamily, fontWeight: 900, fontSize: 40, color: C.tealDeep, textAlign: 'center', padding: '10px 0 6px'}}>
								EP {eps[i]}
							</div>
						</div>
					);
				})}
			</div>
			<Pop delay={30} style={{marginTop: 40}}>
				<Headline size={64}>
					{scene.qtotal} questions from Episodes {first}–{last}
				</Headline>
			</Pop>
			<Pop delay={40} style={{marginTop: 26}}>
				<Chip bg={C.orange} size={48}>
					Can you score {scene.qtotal}/{scene.qtotal}?
				</Chip>
			</Pop>
		</AbsoluteFill>
	);
};

/* Question: blurred art from the episode it came from, score dots, quiz card, 3-second countdown. */
export const QtQuestion: React.FC<{scene: Scene; durationInFrames: number}> = ({scene, durationInFrames}) => (
	<AbsoluteFill>
		<Illustration src={scene.image!} durationInFrames={durationInFrames} dim={0.62} blur={10} />
		<ScoreDots n={scene.qnum!} total={scene.qtotal!} done={false} />
		<QuizCard
			quiz={scene.quiz!}
			reveal={false}
			countdownFrom={durationInFrames - 6}
			label={`Question ${scene.qnum} · from Ep ${scene.fromEpisode}`}
			labelBg={C.red}
			top={260}
			noComment
		/>
	</AbsoluteFill>
);

/* Answer: correct option lights up, one-line "why", in-app badge when the question is in the Prep50 app. */
export const QtAnswer: React.FC<{scene: Scene; durationInFrames: number}> = ({scene, durationInFrames}) => (
	<AbsoluteFill>
		<Illustration src={scene.image!} durationInFrames={durationInFrames} dim={0.62} blur={10} />
		<ScoreDots n={scene.qnum!} total={scene.qtotal!} done />
		<QuizCard quiz={scene.quiz!} reveal label={`Answer: ${scene.quiz!.answer}`} labelBg={C.green} top={260} noComment />
		{scene.why ? (
			<div style={{position: 'absolute', bottom: 330, left: 60, right: 60}}>
				<SlideIn delay={8}>
					<div
						style={{
							background: 'rgba(255,255,255,0.95)',
							borderLeft: `18px solid ${C.yellow}`,
							borderRadius: 26,
							padding: '24px 34px',
							fontFamily,
							fontWeight: 800,
							fontSize: scene.why.length > 70 ? 36 : 42,
							color: C.tealDeep,
							lineHeight: 1.2,
						}}
					>
						{scene.why}
					</div>
				</SlideIn>
			</div>
		) : null}
		{scene.inApp ? (
			<div style={{position: 'absolute', bottom: 200, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
				<Pop delay={16}>
					<div
						style={{
							whiteSpace: 'nowrap',
							background: C.yellow,
							color: C.tealDeep,
							fontFamily,
							fontWeight: 900,
							fontSize: 34,
							padding: '16px 30px',
							borderRadius: 999,
						}}
					>
						This exact question is on the Prep50 app
					</div>
				</Pop>
			</div>
		) : null}
	</AbsoluteFill>
);

/* Scoreboard: how did you do? */
export const QtEnd: React.FC<{scene: Scene; durationInFrames: number}> = ({scene}) => {
	const f = useCurrentFrame();
	const eps = scene.episodes ?? [];
	const t = scene.qtotal ?? 5;
	const rows: [string, string, string][] = [
		[`${t}/${t}`, "You're JAMB-ready", C.green],
		[`${t - 2}–${t - 1}`, 'Rewatch the episode you missed', C.orange],
		[`0–${t - 3}`, `Start again from Episode ${eps[0]}`, C.red],
	];
	return (
		<AbsoluteFill style={{alignItems: 'center', paddingTop: 260}}>
			<Pop>
				<Headline size={96} color={C.yellow}>
					How many did you get?
				</Headline>
			</Pop>
			<div style={{marginTop: 60, display: 'flex', flexDirection: 'column', gap: 28, width: 940}}>
				{rows.map(([score, label, col], i) => (
					<SlideIn key={score} delay={10 + i * 8} dir={i % 2 ? -1 : 1}>
						<div style={{display: 'flex', alignItems: 'center', gap: 30, background: C.white, borderRadius: 30, padding: '24px 30px', boxShadow: '0 14px 40px rgba(0,0,0,0.3)'}}>
							<div
								style={{
									minWidth: 190,
									textAlign: 'center',
									background: col,
									color: C.white,
									borderRadius: 22,
									padding: '14px 10px',
									fontFamily,
									fontWeight: 900,
									fontSize: 56,
								}}
							>
								{score}
							</div>
							<div style={{fontFamily, fontWeight: 900, fontSize: 44, color: C.tealDeep, lineHeight: 1.1}}>{label}</div>
						</div>
					</SlideIn>
				))}
			</div>
			<Pop delay={40} style={{marginTop: 60}}>
				<div style={{transform: `rotate(${interpolate(Math.sin(f / 8), [-1, 1], [-2, 2])}deg)`}}>
					<Chip bg={C.orange} size={54}>
						Comment your score!
					</Chip>
				</div>
			</Pop>
		</AbsoluteFill>
	);
};

type P = {durationInFrames: number; video: string; scene: Scene};
export const QT_SCENES: Record<string, React.FC<P>> = {
	'qt-open': QtOpen,
	'qt-q': QtQuestion,
	'qt-a': QtAnswer,
	'qt-end': QtEnd,
};
