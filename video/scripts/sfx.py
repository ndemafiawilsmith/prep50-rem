"""Generate the Prep50 sound-effect library with ElevenLabs Sound Effects.
Writes public/sfx/<name>.mp3 and public/sfx/library.json. Skips files that exist."""
import json, os, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'sfx')
SFX = {
 # transitions / UI
 'whoosh-soft':   ('Soft clean airy whoosh transition, short, modern UI motion graphics', 0.8),
 'whoosh-heavy':  ('Deep cinematic whoosh swipe transition with low bass body', 1.2),
 'swoosh-up':     ('Quick rising swoosh, light and bright, for text sliding in', 0.6),
 'pop':           ('Soft bubbly pop, satisfying UI element appearing, clean', 0.4),
 'click':         ('Crisp soft UI click, single', 0.3),
 'impact-hit':    ('Punchy cinematic impact hit with sub bass boom, single hit, short tail', 1.5),
 'stamp-thud':    ('Loud heavy rubber stamp slammed hard onto paper on a wooden desk, single punchy close-up thud, very present', 0.8),
 'riser':         ('Short tension riser building up, cinematic, ends abruptly', 2.5),
 'reveal-shimmer':('Magical sparkling shimmer with soft chime, logo reveal, bright and premium', 2.0),
 'notification':  ('Pleasant bright phone notification ding, modern app', 0.8),
 # quiz
 'tick':          ('Single clock tick, crisp and dry', 0.3),
 'countdown':     ('Three second game show countdown, ticking clock with rising tension, ends on beat', 3.2),
 'correct':       ('Bright happy correct answer chime, game show, two rising notes', 1.2),
 'wrong-buzz':    ('Short soft wrong answer buzzer, friendly not harsh', 0.8),
 'crowd-ooh':     ('Small audience going ooooh in surprise, short', 1.5),
 # story moments
 'gavel':         ('Loud close-up wooden judge gavel strike on sound block, single sharp knock, courtroom echo, very present', 1.5),
 'heartbeat':     ('Slow tense heartbeat, two beats, deep and cinematic', 2.0),
 'tyre-screech':  ('Car tyres screeching on asphalt, short sudden braking', 1.8),
 'heart-monitor': ('Hospital heart monitor beeping steadily, three beeps', 2.5),
 'paper-rustle':  ('Paper receipt being unfolded, rustle, close up', 1.0),
 'phone-vibrate': ('Mobile phone vibrating on a table, two buzzes', 1.2),
 'door-slam':     ('Wooden door slamming shut, indoor', 1.0),
 'gasp':          ('Single young woman gasping in shock', 0.8),
 'courtroom-murmur': ('Courtroom crowd murmuring in surprise then settling', 3.0),
 'drum-roll':     ('Short talking drum flourish, West African, energetic', 2.0),
 'cash':          ('Coins and cash register cha-ching, short', 1.0),
 'sad-piano':     ('Short sad emotional piano sting, three soft notes, reverb', 2.5),
 'camera-flash':  ('Camera flash shutter click with flash pop', 0.6),
}
def gen(item):
    name, (prompt, dur) = item
    out = os.path.join(root, f'{name}.mp3')
    if os.path.exists(out): return name, 'cached'
    body = {'text': prompt, 'duration_seconds': max(0.5, dur), 'prompt_influence': 0.6}
    req = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation', data=json.dumps(body).encode(),
        headers={'xi-api-key': 'proxy-injected', 'Content-Type': 'application/json'})
    try:
        open(out, 'wb').write(urllib.request.urlopen(req, timeout=120).read())
    except urllib.error.HTTPError as e:
        return name, f'FAILED {e.code} {e.read()[:150]}'
    return name, 'ok'
os.makedirs(root, exist_ok=True)
with ThreadPoolExecutor(4) as ex:
    for n, s in ex.map(gen, SFX.items()): print(n, s)
lib = {n: {'file': f'sfx/{n}.mp3', 'prompt': p, 'source': 'ElevenLabs Sound Effects'} for n, (p, _) in SFX.items()}
for f in sorted(os.listdir(root)):
    if f.startswith('rm-'): lib[f[:-4]] = {'file': f'sfx/{f}', 'source': '@remotion/sfx (MIT)'}
json.dump(lib, open(os.path.join(root, 'library.json'), 'w'), indent=1)
