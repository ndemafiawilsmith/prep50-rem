"""Generate ElevenLabs voiceover + word timings for every video.

Sources:
  scripts/videos.json   hand-built videos (scenes listed explicitly)
  scripts/stories.json  story-time videos (hook → beats → quiz → answer → outro)

Writes public/audio/<video>/{scene}.mp3 + manifest.json, and src/manifests.ts.
The ElevenLabs key is injected by the network proxy; no key is stored in this repo.

Usage: python3 scripts/tts.py [video-id ...]
"""
import base64, json, os, re, sys, urllib.request

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.join(here, '..')
cfg = json.load(open(os.path.join(here, 'videos.json')))
stories = json.load(open(os.path.join(here, 'stories.json')))['stories']

# How words are SAID (left) vs how captions SHOW them (right is restored after alignment).
PRONOUNCE = {
    'Ade': 'Ahdeh',          # Yoruba name: AH-deh, not "aid"
    'UTME': 'U. T. M. E.',   # spelled out letter by letter
    'NDLEA': 'N. D. L. E. A.',
    'WAEC': 'Way-ek',        # said as one word (way-ek), not letters
}

CTA = "Get twenty-five practice questions for every chapter on the Prep50 app. Prep50. Leading you through!"


def story_scenes(s):
    quiz = {'question': s['question'], 'options': s['options'], 'answer': s['answer']}
    common = {'chapter': s['chapter'], 'chapterTitle': s['chapterTitle']}
    scenes = [{'id': 's1', 'visual': 'story-hook', 'card': s['hookCard'], 'music': s.get('music'), 'icon': s.get('hookIcon'), 'sfx': ['reveal-shimmer'],
               'text': f"{s['hook']} Story time, from JAMB's new novel, Wounds to Wings.", **common}]
    for i, b in enumerate(s['beats']):
        scenes.append({'id': f's{i + 2}', 'visual': 'beat', 'beat': i, **b, **common})
    n = len(scenes)
    scenes += [
        {'id': f's{n + 1}', 'visual': 'quiz-q', 'quiz': quiz, **common,
         'text': f"Now, JAMB could ask you this. {s.get('spokenQuestion', s['question'])}"},
        {'id': f's{n + 2}', 'visual': 'quiz-a', 'quiz': quiz, **common,
         'text': f"The answer is {s['answer']}. {s['options'][s['answer']]}."},
        {'id': f's{n + 3}', 'visual': 'cta', 'line1': '25 questions per chapter', 'line2': 'Download Prep50', 'text': CTA},
    ]
    return scenes


def spoken(text):
    for show, say in PRONOUNCE.items():
        text = re.sub(rf'\b{re.escape(show)}\b', say, text)
    return text


def restore(words):
    """Merge/rename aligned words so captions show the normal spelling."""
    seqs = [(show, say.split()) for show, say in PRONOUNCE.items()]
    out, i = [], 0
    core = lambda w: re.sub(r"[.,!?;:'’]+$", '', w)
    while i < len(words):
        for show, toks in seqs:
            n = len(toks)
            chunk = words[i:i + n]
            if len(chunk) == n and [core(w['word']).rstrip('.') for w in chunk] == [t.rstrip('.') for t in toks]:
                last = chunk[-1]['word']
                tail = last[len(core(last)):]
                if n > 1:
                    tail = tail[1:] if tail.startswith('.') else tail  # "E." → keep only extra punctuation
                out.append({'word': show + tail, 'start': chunk[0]['start'], 'end': chunk[-1]['end']})
                i += n
                break
            if n == 1 and chunk and words[i]['word'].startswith(toks[0]):
                out.append({**words[i], 'word': show + words[i]['word'][len(toks[0]):]})
                i += 1
                break
        else:
            out.append(words[i])
            i += 1
    return out


def tts(text, prev, nxt, voice):
    body = {"text": text, "model_id": cfg['model_id'],
            "voice_settings": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.3, "use_speaker_boost": True},
            "previous_text": prev, "next_text": nxt}
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps(body).encode(), headers={"xi-api-key": "proxy-injected", "Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(req))


def build(vid, scenes, voice):
    d = os.path.join(root, 'public', 'audio', vid)
    os.makedirs(d, exist_ok=True)
    manifest = []
    for i, s in enumerate(scenes):
        say = spoken(s['text'])
        mp3, meta = os.path.join(d, f"{s['id']}.mp3"), os.path.join(d, f"{s['id']}.json")
        cached = os.path.exists(mp3) and os.path.exists(meta) and json.load(open(meta)).get('key') == [say, voice]
        if not cached:
            r = tts(say, spoken(scenes[i - 1]['text']) if i else None,
                    spoken(scenes[i + 1]['text']) if i + 1 < len(scenes) else None, voice)
            open(mp3, 'wb').write(base64.b64decode(r['audio_base64']))
            a = r['alignment']
            words, cur = [], None
            for ch, st, en in zip(a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds']):
                if ch.isspace():
                    cur = None
                    continue
                if cur is None:
                    cur = {"word": "", "start": st, "end": en}
                    words.append(cur)
                cur['word'] += ch
                cur['end'] = en
            json.dump({"key": [say, voice], "duration": a['character_end_times_seconds'][-1],
                       "words": restore(words)}, open(meta, 'w'), indent=1)
            print('  voiced', vid, s['id'])
        m = json.load(open(meta))
        manifest.append({**s, "audio": f"audio/{vid}/{s['id']}.mp3", "duration": m['duration'], "words": m['words']})
    json.dump(manifest, open(os.path.join(d, 'manifest.json'), 'w'), indent=1, ensure_ascii=False)
    print(vid, round(sum(m['duration'] for m in manifest), 1), 's')


videos = {**{k: v for k, v in cfg['videos'].items()}, **{s['id']: story_scenes(s) for s in stories}}
only = sys.argv[1:]
for vid, scenes in videos.items():
    if not only or vid in only:
        build(vid, scenes, cfg['voice_id'])

# Register every video that has a manifest in src/manifests.ts
lines = ["// Generated by scripts/tts.py — do not edit by hand.", "import {Scene} from './types';"]
names = []
for i, vid in enumerate(videos):
    if os.path.exists(os.path.join(root, 'public', 'audio', vid, 'manifest.json')):
        lines.append(f"import v{i} from '../public/audio/{vid}/manifest.json';")
        names.append(f"\t'{vid}': v{i} as unknown as Scene[],")
lines += ["", "export const VIDEOS: Record<string, Scene[]> = {", *names, "};", ""]
open(os.path.join(root, 'src', 'manifests.ts'), 'w').write('\n'.join(lines))
