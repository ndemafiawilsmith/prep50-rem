// Render one still per scene (mid-point + late frame) for visual QA.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
const ids = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
for (const id of ids) {
  const comp = await selectComposition({serveUrl, id});
  const scenes = comp.props.scenes; const fps = comp.fps;
  const HOLD = {question: 4, 'quiz-q': 4, 'ep-quiz-q': 4, 'qt-q': 3.4, 'qt-open': 0.3, 'qt-end': 1, 'ep-open': 0.4, 'ep-next': 0.8, cta: 1.2};
  let from = 0; const frames = [];
  for (const s of scenes) {
    const d = Math.ceil((s.duration + 0.35 + (HOLD[s.visual] ?? 0)) * fps);
    frames.push([s.id + '-' + s.visual, from + Math.floor(d * 0.75)]);
    from += d;
  }
  fs.mkdirSync(`out/stills/${id}`, {recursive: true});
  for (const [name, frame] of frames) {
    await renderStill({serveUrl, composition: comp, frame, output: `out/stills/${id}/${name}.png`, scale: 0.4});
  }
  console.log(id, 'stills done');
}
