export type Word = {word: string; start: number; end: number};

export type Scene = {
	id: string;
	visual: string;
	text: string;
	audio: string;
	duration: number;
	words: Word[];
};

// Extra seconds held after a scene's voiceover ends (e.g. quiz countdown).
export const HOLD: Record<string, number> = {
	question: 4,
	cta: 1.2,
};

export const sceneFrames = (s: Scene, fps: number) =>
	Math.ceil((s.duration + 0.35 + (HOLD[s.visual] ?? 0)) * fps);
