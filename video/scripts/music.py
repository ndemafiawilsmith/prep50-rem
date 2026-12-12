"""Generate original instrumental music beds with ElevenLabs Music. Writes public/music/<name>.mp3."""
import json, os, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'music')
TRACKS = {
 'hype-afrobeats': ('Upbeat modern Afrobeats and Amapiano instrumental for a social media promo, log drums, shakers, '
                    'bright synth plucks, confident and energetic, 112 BPM, no vocals, clean loopable ending', 48000),
 'story-emotional': ('Warm emotional cinematic underscore for a storytelling video, soft piano and strings with subtle '
                     'West African percussion and kora, hopeful but tender, slow build, no vocals', 85000),
 'drama-tension': ('Dark suspenseful cinematic underscore, low pulsing synth, tense strings, distant talking drum hits, '
                   'mysterious and dramatic, no vocals, sits under a voiceover', 85000),
 'triumph-uplifting': ('Uplifting triumphant cinematic underscore, piano, swelling strings, light Afro percussion, '
                       'victory and hope, builds to a warm finish, no vocals', 85000),
}
def gen(item):
    name, (prompt, ms) = item
    out = os.path.join(root, f'{name}.mp3')
    if os.path.exists(out): return name, 'cached'
    body = {'prompt': prompt, 'music_length_ms': ms}
    req = urllib.request.Request('https://api.elevenlabs.io/v1/music', data=json.dumps(body).encode(),
                                 headers={'xi-api-key': 'proxy-injected', 'Content-Type': 'application/json'})
    try:
        open(out, 'wb').write(urllib.request.urlopen(req, timeout=600).read())
    except urllib.error.HTTPError as e:
        return name, f'FAILED {e.code} {e.read()[:200]}'
    return name, 'ok'
os.makedirs(root, exist_ok=True)
with ThreadPoolExecutor(4) as ex:
    for n, s in ex.map(gen, TRACKS.items()): print(n, s, flush=True)
json.dump({n: {'file': f'music/{n}.mp3', 'prompt': p, 'source': 'ElevenLabs Music'} for n, (p, _) in TRACKS.items()},
          open(os.path.join(root, 'library.json'), 'w'), indent=1)
