"""Generate ElevenLabs voiceover + word timings for every scene in videos.json.
Key is injected by the network proxy; no key is stored in this repo."""
import json, base64, os, sys, urllib.request
here = os.path.dirname(os.path.abspath(__file__))
cfg = json.load(open(os.path.join(here, 'videos.json')))
out_root = os.path.join(here, '..', 'public', 'audio')
only = sys.argv[1:]
for vid, scenes in cfg['videos'].items():
    if only and vid not in only: continue
    d = os.path.join(out_root, vid); os.makedirs(d, exist_ok=True)
    manifest = []
    for i, s in enumerate(scenes):
        mp3 = os.path.join(d, f"{s['id']}.mp3"); meta = os.path.join(d, f"{s['id']}.json")
        if not (os.path.exists(mp3) and os.path.exists(meta) and json.load(open(meta)).get('text') == s['text']):
            body = {"text": s['text'], "model_id": cfg['model_id'],
                    "voice_settings": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.35, "use_speaker_boost": True},
                    "previous_text": scenes[i-1]['text'] if i else None,
                    "next_text": scenes[i+1]['text'] if i+1 < len(scenes) else None}
            req = urllib.request.Request(
                f"https://api.elevenlabs.io/v1/text-to-speech/{cfg['voice_id']}/with-timestamps?output_format=mp3_44100_128",
                data=json.dumps(body).encode(), headers={"xi-api-key": "proxy-injected", "Content-Type": "application/json"})
            r = json.load(urllib.request.urlopen(req))
            open(mp3, 'wb').write(base64.b64decode(r['audio_base64']))
            a = r['alignment']; words = []; cur = None
            for ch, st, en in zip(a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds']):
                if ch.isspace():
                    cur = None; continue
                if cur is None:
                    cur = {"word": "", "start": st, "end": en}; words.append(cur)
                cur['word'] += ch; cur['end'] = en
            json.dump({"text": s['text'], "duration": a['character_end_times_seconds'][-1], "words": words}, open(meta, 'w'), indent=1)
            print('generated', vid, s['id'])
        m = json.load(open(meta))
        manifest.append({**s, "audio": f"audio/{vid}/{s['id']}.mp3", "duration": m['duration'], "words": m['words']})
    json.dump(manifest, open(os.path.join(d, 'manifest.json'), 'w'), indent=1)
    print(vid, 'total', round(sum(m['duration'] for m in manifest), 1), 's')
