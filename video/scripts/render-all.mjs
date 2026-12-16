// Bundle once, render every composition (or those named), then normalise loudness for social.
import {bundle} from '@remotion/bundler';
import {getCompositions, renderMedia} from '@remotion/renderer';
import {execFileSync, spawnSync} from 'child_process';
import fs from 'fs';
const only = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const comps = (await getCompositions(serveUrl)).filter((c) => !only.length || only.includes(c.id));
fs.mkdirSync('out', {recursive: true});
for (const c of comps) {
  const raw = `out/.${c.id}.raw.mp4`, final = `out/${c.id}.mp4`;
  await renderMedia({serveUrl, composition: c, codec: 'h264', outputLocation: raw, imageFormat: 'jpeg'});
  // Two-pass LINEAR loudness normalisation to -14 LUFS: one even gain for the whole track,
  // so the voice/music/SFX balance set in the composition is kept (single-pass loudnorm is dynamic and lifts the music in gaps).
  const probe = spawnSync('ffmpeg', ['-hide_banner', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=20:print_format=json', '-f', 'null', '-'], {encoding: 'utf8'}).stderr;
  const m = JSON.parse(probe.slice(probe.lastIndexOf('{'), probe.lastIndexOf('}') + 1));
  const ln = `loudnorm=I=-14:TP=-1.5:LRA=20:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-c:v', 'copy', '-af', ln, '-ar', '44100',
    '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', final]);
  fs.unlinkSync(raw);
  console.log('rendered', final);
}
