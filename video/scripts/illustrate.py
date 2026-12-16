"""Generate illustrations with OpenAI gpt-image-2 (medium, 1024x1536).
  python3 scripts/illustrate.py characters            -> public/ill/characters/<name>.png
  python3 scripts/illustrate.py episodes [ids...]     -> public/ill/<episode>/<beat>.jpg  (from scripts/episodes.json)
Cached by prompt: re-running only generates what changed. Costs are logged to public/ill/costs.jsonl."""
import json, os, sys, base64, hashlib, time, uuid, urllib.request, concurrent.futures as cf
from PIL import Image
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = json.load(open(os.path.join(root, 'scripts', 'characters.json')))
ILL = os.path.join(root, 'public', 'ill')
HDR = {"Authorization": "Bearer proxy-injected"}
PRICE_IN, PRICE_IMG_IN, PRICE_OUT = 5e-6, 8e-6, 30e-6


def call(prompt, refs):
    if refs:  # edits endpoint with reference images (multipart)
        b = uuid.uuid4().hex
        parts = []
        def field(n, v): parts.append(f'--{b}\r\nContent-Disposition: form-data; name="{n}"\r\n\r\n{v}\r\n'.encode())
        for n, v in [("model", "gpt-image-2"), ("prompt", prompt), ("size", "1024x1536"), ("quality", "medium")]:
            field(n, v)
        for r in refs:
            parts.append(f'--{b}\r\nContent-Disposition: form-data; name="image[]"; filename="{os.path.basename(r)}"\r\nContent-Type: image/png\r\n\r\n'.encode() + open(r, 'rb').read() + b'\r\n')
        parts.append(f'--{b}--\r\n'.encode())
        req = urllib.request.Request("https://api.openai.com/v1/images/edits", b''.join(parts), {**HDR, "Content-Type": f"multipart/form-data; boundary={b}"})
    else:
        req = urllib.request.Request("https://api.openai.com/v1/images/generations",
            json.dumps({"model": "gpt-image-2", "prompt": prompt, "size": "1024x1536", "quality": "medium"}).encode(), {**HDR, "Content-Type": "application/json"})
    for attempt in range(3):
        try:
            return json.load(urllib.request.urlopen(req, timeout=400))
        except urllib.error.HTTPError as e:
            msg = e.read()[:400]
            if e.code in (429, 500, 502, 503) and attempt < 2: time.sleep(20); continue
            raise SystemExit(f"OpenAI {e.code}: {msg}")


def gen(out, prompt, refs=()):
    key = hashlib.sha1((prompt + '|' + ','.join(refs)).encode()).hexdigest()[:12]
    tag = out + '.key'
    if os.path.exists(out) and os.path.exists(tag) and open(tag).read() == key:
        return 0.0
    d = call(prompt, [r for r in refs])
    png = base64.b64decode(d["data"][0]["b64_json"])
    os.makedirs(os.path.dirname(out), exist_ok=True)
    if out.endswith('.jpg'):
        tmp = out + '.png'; open(tmp, 'wb').write(png)
        Image.open(tmp).convert('RGB').save(out, quality=88); os.remove(tmp)
    else:
        open(out, 'wb').write(png)
    open(tag, 'w').write(key)
    u = d.get('usage', {}); di = u.get('input_tokens_details', {})
    cost = di.get('text_tokens', 0) * PRICE_IN + di.get('image_tokens', 0) * PRICE_IMG_IN + u.get('output_tokens', 0) * PRICE_OUT
    with open(os.path.join(ILL, 'costs.jsonl'), 'a') as f:
        f.write(json.dumps({"file": os.path.relpath(out, ILL), "usage": u, "usd": round(cost, 4)}) + '\n')
    print(f"  {os.path.relpath(out, ILL)}  ${cost:.3f}", flush=True)
    return cost


def jobs_characters(names):
    for n, desc in C['characters'].items():
        if not names or n in names:
            yield (os.path.join(ILL, 'characters', f'{n}.png'), C['sheet'] + desc + ' ' + C['style'], ())


def jobs_episodes(ids):
    eps = json.load(open(os.path.join(root, 'scripts', 'episodes.json')))['episodes']
    for e in eps:
        if ids and e['id'] not in ids: continue
        for b in e['beats']:
            if 'image' not in b: continue
            im = b['image']
            if 'reuse' in im: continue
            cast = im.get('cast', [])
            refs = tuple(os.path.join(ILL, 'characters', f'{c}.png') for c in cast)
            outfits = im.get('outfits', {})
            who = ' '.join(f"Reference image {i+1} shows {C['characters'][c].split(',')[0]}; "
                           + (f"keep the same face, hair and build, but here wears {outfits[c]}." if c in outfits else "keep the same face, hair, build and outfit.")
                           for i, c in enumerate(cast))
            prompt = f"{C['style']} Vertical 2:3 scene illustration for a story video. {who} Scene: {im['prompt']} Leave the lower third slightly darker and uncluttered for captions."
            yield (os.path.join(ILL, e['id'], f"{b['id']}.jpg"), prompt, refs)


if __name__ == '__main__':
    mode, args = sys.argv[1], sys.argv[2:]
    jobs = list(jobs_characters(args) if mode == 'characters' else jobs_episodes(args))
    with cf.ThreadPoolExecutor(4) as ex:
        total = sum(ex.map(lambda j: gen(*j), jobs))
    print(f"done: {len(jobs)} images, ${total:.2f} this run")
