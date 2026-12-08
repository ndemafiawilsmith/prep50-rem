import {continueRender, delayRender, staticFile} from 'remotion';

// Fonts are bundled locally (public/fonts) so rendering needs no network.
export const fontFamily = 'Montserrat';
if (typeof document !== 'undefined') {
	const handle = delayRender('Loading Montserrat');
	Promise.all(
		[600, 800, 900].map((w) =>
			new FontFace(fontFamily, `url(${staticFile(`fonts/montserrat-${w}.woff2`)}) format('woff2')`, {weight: String(w)})
				.load()
				.then((f) => document.fonts.add(f)),
		),
	)
		.then(() => continueRender(handle))
		.catch((e) => {
			console.error(e);
			continueRender(handle);
		});
}
// Sampled from brand/prep50-logo.jpg — keep in sync with brand/brand.json
export const C = {
	teal: '#0e777a',
	tealDark: '#07484a',
	tealDeep: '#032a2c',
	red: '#ed3338',
	maroon: '#a33234',
	orange: '#f79534',
	yellow: '#fac22d',
	navy: '#2c3c60',
	lightBlue: '#afe1f8',
	white: '#ffffff',
	green: '#2ecc71',
};

export const FPS = 30;
export const W = 1080;
export const H = 1920;
