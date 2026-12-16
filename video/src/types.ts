export type Word = {word: string; start: number; end: number};

export type Scene = {
	id: string;
	visual: string;
	text: string;
	audio: string;
	duration: number;
	words: Word[];
	// optional story-template props
	card?: string;
	style?: 'big' | 'card' | 'quote' | 'stamp';
	speaker?: string;
	beat?: number;
	chapter?: number;
	chapterTitle?: string;
	line1?: string;
	line2?: string;
	quiz?: {question: string; options: Record<string, string>; answer: string};
	icon?: string;
	sfx?: string[];
	music?: string;
	// series episodes
	image?: string;
	episode?: number;
	title?: string;
	// question-time videos
	qnum?: number;
	qtotal?: number;
	fromEpisode?: number;
	inApp?: boolean;
	why?: string;
	episodes?: number[];
	images?: string[];
};

// Extra seconds held after a scene's voiceover ends (e.g. quiz countdown).
export const HOLD: Record<string, number> = {
	question: 4,
	'quiz-q': 4,
	'ep-quiz-q': 4,
	'qt-q': 3.4,
	'qt-open': 0.3,
	'qt-end': 1,
	'ep-open': 0.4,
	'ep-next': 0.8,
	cta: 1.2,
};

export const sceneFrames = (s: Scene, fps: number) =>
	Math.ceil((s.duration + 0.35 + (HOLD[s.visual] ?? 0)) * fps);
