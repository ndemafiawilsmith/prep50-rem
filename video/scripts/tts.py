"""Generate ElevenLabs voiceover + word timings for every video.

Sources:
  scripts/videos.json   hand-built videos (scenes listed explicitly)
  scripts/stories.json  story-time videos (hook → beats → quiz → answer → outro)

Writes public/audio/<video>/{scene}.mp3 + manifest.json, and src/manifests.ts.
The ElevenLabs key is injected by the network proxy; no key is stored in this repo.

Usage: python3 scripts/tts.py [video-id ...]
"""
import subprocess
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
    'WAEC': 'Wah-ek',        # said as one word: wa-ek, not letters
    'JSS2': 'J. S. S. two',
}

TEMPO = cfg.get('tempo', 1.0)  # playback speed applied after TTS (pitch kept); v4 ignores the API speed setting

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


EP_CTA = "Follow for the next episode. And practise every Wounds to Wings question on the Prep50 app."


def load_bank():
    import csv
    path = os.path.join(root, '..', 'content', 'prep50_w2w_questions.csv')
    return {r['question_id']: r for r in csv.DictReader(open(path, encoding='utf-8'))} if os.path.exists(path) else {}


def episode_scenes(e, bank, nxt=None):
    quiz, in_app = get_question(e['questionId'], bank, load_our_bank())
    if not quiz['question'].rstrip().endswith(('?', '...')):
        quiz['question'] = quiz['question'].rstrip() + ' ...'
    q = {'correct_option': quiz['answer']}
    common = {'chapter': e['chapter'], 'chapterTitle': e['chapterTitle'], 'episode': e['episode']}
    img = lambda ref: f"ill/{ref}.jpg"
    first = img(f"{e['id']}/{e['beats'][0]['id']}")
    scenes = [{'id': 's1', 'visual': 'ep-open', 'title': e['title'], 'image': first, 'music': e.get('music'), 'text': e['open'], **common}]
    if e.get('previously'):
        scenes.append({'id': 'prev', 'visual': 'ep-prev', 'image': img(e['previously']['image']), 'text': e['previously']['text'], **common})
    for i, b in enumerate(e['beats']):
        im = b.get('image', {})
        src = img(im['reuse']) if 'reuse' in im else img(f"{e['id']}/{b['id']}")
        scenes.append({'id': b['id'], 'visual': 'ill-beat', 'beat': i, 'image': src, 'text': b['text'], 'card': b.get('card'),
                       'style': b.get('style', 'card'), 'sfx': b.get('sfx', []), **common})
    ans = q['correct_option']
    scenes += [
        {'id': 'q', 'visual': 'ep-quiz-q', 'quiz': quiz, 'inApp': in_app, **common, 'text': f"JAMB-style question. {e.get('spokenQuestion', quiz['question'])}"},
        {'id': 'a', 'visual': 'ep-quiz-a', 'quiz': quiz, 'inApp': in_app, **common,
         'text': f"The answer is {ans}. {quiz['options'][ans]}." + (" This exact question is on the Prep50 app." if in_app else "")},
        {'id': 'next', 'visual': 'ep-next', 'title': e['next']['title'], 'line1': e['next'].get('label'), 'image': img(e['next'].get('image') or (f"{nxt['id']}/{nxt['beats'][0]['id']}" if nxt else f"{e['id']}/{e['beats'][-1]['id']}")), 'text': e['next']['text'], **common},
        {'id': 'cta', 'visual': 'cta', 'line1': 'Every W2W question', 'line2': 'Download Prep50', 'text': EP_CTA},
    ]
    return scenes


QT_END = "How many did you get? Comment your score! Missed one? Rewatch the episodes on our page."
NUM = {1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five'}


def load_our_bank():
    path = os.path.join(root, '..', 'content', 'question_bank.json')
    return {q['id']: q for q in json.load(open(path))} if os.path.exists(path) else {}


def get_question(qid, bank, ours):
    cap = lambda t: t[:1].upper() + t[1:]
    if qid in bank:
        q = bank[qid]
        return {'question': q['question'].replace('\n', ' ').strip(), 'options': {k: cap(q[f'option_{k.lower()}']) for k in 'ABCD'},
                'answer': q['correct_option']}, True
    q = ours[qid]
    return {'question': q['question'], 'options': {k: cap(v) for k, v in q['options'].items()}, 'answer': q['answer']}, False


def quiz_scenes(qz, bank, ours, eps_by_num):
    eps = qz['episodes']
    first_img = lambda n: f"ill/{eps_by_num[n]['id']}/{eps_by_num[n]['beats'][0]['id']}.jpg"
    total = len(qz['questions'])
    common = {'chapter': qz['chapter'], 'chapterTitle': qz['chapterTitle']}
    scenes = [{'id': 'open', 'visual': 'qt-open', 'music': qz.get('music'), 'episodes': eps, 'qtotal': total,
               'images': [first_img(n) for n in eps], **common,
               'text': f"Question time! {NUM[total].capitalize()} questions from Wounds to Wings, episodes {NUM.get(eps[0], eps[0])} to {NUM.get(eps[-1], eps[-1])}. Can you get all {NUM[total]}?"}]
    for i, item in enumerate(qz['questions'], 1):
        quiz, in_app = get_question(item['id'], bank, ours)
        if item.get('question'):
            quiz['question'] = item['question']
        if not quiz['question'].rstrip().endswith(('?', '...')):
            quiz['question'] = quiz['question'].rstrip() + ' ...'
        ep = eps_by_num[item['from']]
        img = f"ill/{ep['id']}/{item.get('image', ep['beats'][min(len(ep['beats']) - 1, 1)]['id'])}.jpg"
        base = {'quiz': quiz, 'qnum': i, 'qtotal': total, 'fromEpisode': item['from'], 'image': img, 'inApp': in_app, **common}
        ans = quiz['answer']
        scenes.append({'id': f'q{i}', 'visual': 'qt-q', **base, 'text': f"Question {NUM[i]}. {item['spoken']}"})
        scenes.append({'id': f'a{i}', 'visual': 'qt-a', 'why': item['why'], **base,
                       'text': f"{ans}! {quiz['options'][ans]}. {item.get('whySpoken', item['why'])}"})
    scenes += [
        {'id': 'end', 'visual': 'qt-end', 'episodes': eps, 'qtotal': total, **common, 'text': QT_END},
        {'id': 'cta', 'visual': 'cta', 'line1': 'Every W2W question', 'line2': 'Download Prep50', 'text': EP_CTA},
    ]
    return scenes


RC_CTA = "Now test yourself, with every question, on the Prep50 app."


def recap_scenes(r):
    common = {'chapter': r['chapter'], 'chapterTitle': r['chapterTitle']}
    img = lambda ref: f"ill/{ref}.jpg"
    scenes = [{'id': 'open', 'visual': 'ep-open', 'line1': 'RECAP', 'title': f"Chapter {r['chapter']} in 60 Seconds",
               'image': img(r['cover']), 'music': r.get('music'), 'text': r['open'], **common}]
    for i, b in enumerate(r['beats'], 1):
        scenes.append({'id': f'b{i}', 'visual': 'ill-beat', 'beat': i - 1, 'image': img(b['image']), 'text': b['text'],
                       'card': b['card'], 'style': b.get('style', 'card'), 'sfx': b.get('sfx', []), **common})
    scenes += [
        {'id': 'next', 'visual': 'ep-next', 'title': r['next']['title'], 'line1': r['next'].get('label'), 'image': img(r['next']['image']),
         'text': r['next']['text'], **common},
        {'id': 'cta', 'visual': 'cta', 'line1': 'Every W2W question', 'line2': 'Download Prep50', 'text': RC_CTA},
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
        key = [say, voice] if TEMPO == 1.0 else [say, voice, TEMPO]
        cached = os.path.exists(mp3) and os.path.exists(meta) and json.load(open(meta)).get('key') == key
        if not cached:
            r = tts(say, spoken(scenes[i - 1]['text']) if i else None,
                    spoken(scenes[i + 1]['text']) if i + 1 < len(scenes) else None, voice)
            open(mp3, 'wb').write(base64.b64decode(r['audio_base64']))
            # level every voice clip to -16 LUFS so the voice always sits well above music and SFX
            tmp = mp3 + '.tmp.mp3'
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', mp3, '-af', (f'atempo={TEMPO},' if TEMPO != 1.0 else '') + 'loudnorm=I=-16:TP=-1.5:LRA=11',
                            '-ar', '44100', '-b:a', '192k', tmp], check=True)
            os.replace(tmp, mp3)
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
            for w in words:
                w['start'] /= TEMPO
                w['end'] /= TEMPO
            json.dump({"key": key, "duration": a['character_end_times_seconds'][-1] / TEMPO,
                       "words": restore(words)}, open(meta, 'w'), indent=1)
            print('  voiced', vid, s['id'])
        m = json.load(open(meta))
        manifest.append({**s, "audio": f"audio/{vid}/{s['id']}.mp3", "duration": m['duration'], "words": m['words']})
    json.dump(manifest, open(os.path.join(d, 'manifest.json'), 'w'), indent=1, ensure_ascii=False)
    print(vid, round(sum(m['duration'] for m in manifest), 1), 's')


episodes = json.load(open(os.path.join(root, 'scripts', 'episodes.json')))['episodes']
bank = load_bank()
videos = {**{k: v for k, v in cfg['videos'].items()}, **{s['id']: story_scenes(s) for s in stories},
          **{e['id']: episode_scenes(e, bank, episodes[i + 1] if i + 1 < len(episodes) else None) for i, e in enumerate(episodes)}}
quizzes = json.load(open(os.path.join(root, 'scripts', 'quizzes.json')))['quizzes']
ours = load_our_bank()
eps_by_num = {e['episode']: e for e in episodes}
videos.update({q['id']: quiz_scenes(q, bank, ours, eps_by_num) for q in quizzes})
recaps = json.load(open(os.path.join(root, 'scripts', 'recaps.json')))['recaps']
videos.update({r['id']: recap_scenes(r) for r in recaps})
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
