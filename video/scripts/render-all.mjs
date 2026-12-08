// Bundle once, render every composition (or those named), then normalise loudness for social.
import {bundle} from '@remotion/bundler';
import {getCompositions, renderMedia} from '@remotion/renderer';
import {execFileSync} from 'child_process';
import fs from 'fs';
const only = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const comps = (await getCompositions(serveUrl)).filter((c) => !only.length || only.includes(c.id));
fs.mkdirSync('out', {recursive: true});
for (const c of comps) {
  const raw = `out/.${c.id}.raw.mp4`, final = `out/${c.id}.mp4`;
  await renderMedia({serveUrl, composition: c, codec: 'h264', outputLocation: raw, imageFormat: 'jpeg'});
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11',
    '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', final]);
  fs.unlinkSync(raw);
  console.log('rendered', final);
}
