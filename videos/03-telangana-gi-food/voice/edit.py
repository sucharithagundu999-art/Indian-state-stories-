"""Episode 3 voice edit: every sentence is kept; only long silences are shortened (no speed-up).
Captions are short English phrases with the meaning of each sentence, timed to Whisper segments
(plus two stretches Whisper skipped, timed by hand).

Run:  /opt/video-tools/venv/bin/python -I videos/03-telangana-gi-food/voice/edit.py
Writes: public/food/narration.m4a and brand-kit/src/food/voice-timeline.json
"""
import json, subprocess, pathlib
import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SRC = HERE / 'food-raw.m4a'
SR = 16000
HOP = 0.02
SPEECH_DB = -45
MIN_SIL = 0.55
KEEP_SIL = 0.42
LEAD = 0.15

CAPS = {
    0: ('hook', ['In our Telangana GI tags series:', 'textiles, handicrafts, art forms']),
    1: ('hook', ['Now, episode 3:', 'Food & Agricultural Products!']),
    2: ('hook', ['From a famous Hyderabad dish', 'to special crops from our fields…']),
    3: ('haleem', ['First destination: Hyderabad!']),
    4: ('haleem', ['In Ramzan season,', 'Hyderabad streets smell of Haleem']),
    5: ('haleem', ['Not just a dish:', "the city's food identity"]),
    6: ('haleem', ['Meat, wheat, lentils, spices, ghee', 'slow-cooked for hours']),
    7: ('haleem', ['served with fried onions,', 'mint and lemon']),
    8: ('haleem', ['For this tradition and its', 'Hyderabad connection,']),
    9: ('haleem', ['GI tag in 2010!']),
    10: ('mango', ['Next: to the mango orchards!']),
    11: ('mango', ['Banaganapalle mangoes:', 'sweet, smooth, golden-yellow']),
    12: ('mango', ['Grown in Telangana', 'and Andhra Pradesh too']),
    13: ('mango', ['Eaten fresh in summer,', 'made into juices & desserts']),
    14: ('mango', ['GI recognition in 2017!']),
    15: ('redgram', ['Next stop: Tandur,', 'Vikarabad district!']),
    16: ('redgram', ['The kandi pappu we eat daily', 'has a GI identity too!']),
    17: ('redgram', ["That's Tandur Redgram!"]),
    18: ('redgram', ['Grown in Tandur, Basheerabad,', 'Peddemul and Yalal']),
    19: ('redgram', ['Deep black soils give it', 'its unique character']),
    20: ('redgram', ['GI tag in 2022!']),
    21: ('chilli', ['Final destination: Warangal!']),
    22: ('chilli', ['Chapata Chilli, also called', 'Tomato Chilli']),
    23: ('chilli', ['Not long, but round', 'and flat like a tomato']),
    24: ('chilli', ['Bright red,', 'comparatively low heat']),
    25: ('chilli', ['Used in pickles', 'and food processing']),
    26: ('chilli', ['GI tag in 2025!']),
    27: ('chilli', ["Telangana's 18th", 'GI-registered product!']),
    28: ('ending', ['From a famous Hyderabad dish', 'to special crops from our fields:', "every product is Telangana's pride!"]),
    29: ('ending', ['Celebrate local flavours,', 'support our farmers!']),
    30: ('ending', ['Next episode: the Telangana', 'journey continues']),
    31: ('ending', ['Until then, keep exploring Telangana!']),
    32: ('ending', ['Follow Indian State Stories!']),
}
# speech Whisper skipped: (scene, original start, original end, captions)
EXTRA = [
    ('hook', 17.2, 20.2, ['Why did they get a GI tag?', "Let's find out!"]),
    ('chilli', 110.6, 113.2, ['and as a natural colour']),
]
# (segment, word it starts on, an original time in seconds, or None = segment start)
STEPS = {
    'haleem': [(4, None), (6, None), (6, 'slow'), (7, None), (8, 44.7)],
    'mango': [(11, 'sweet'), (12, 'Indian'), (13, 'juices'), (14, None)],
    'redgram': [(16, None), (17, 'Tandur'), (18, 'Bashirabad'), (19, 'deep'), (20, None)],
    'chilli': [(22, 'Tomato'), (23, None), (24, 'bright'), (25, None), (26, '2025')],
}
CUES = {'textiles': (0, 2.6), 'handicrafts': (0, 3.4), 'art': (0, 4.4), 'food': (1, 'food'), 'dish': (2, 'famous'), 'crops': (2, 14.4),
        'distStart': (12, None), 'distAP': (12, 'Indian'), 'distEnd': (13, 'juices'), 'next': (30, None), 'until': (31, None)}

def main():
    segs = json.load(open(HERE / 'whisper-en.json'))['segments']
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(SRC), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32)
    h = int(HOP * SR)
    db = np.array([10 * np.log10(np.mean(x[i:i + h] ** 2) + 1e-12) for i in range(0, len(x) - h, h)])
    voiced = db > SPEECH_DB
    # silent runs -> cut their middles
    cuts, i, n = [], 0, len(voiced)
    while i < n:
        if not voiced[i]:
            j = i
            while j < n and not voiced[j]: j += 1
            a, b = i * HOP, j * HOP
            if i == 0: cuts.append((0, max(0, b - LEAD)))
            elif j >= n: cuts.append((a + 0.6, n * HOP))
            elif b - a > MIN_SIL: cuts.append((a + KEEP_SIL / 2, b - KEEP_SIL / 2))
            i = j
        else: i += 1
    total_src = len(x) / SR
    keep, t = [], 0.0
    for a, b in cuts:
        if b <= a: continue  # (a trailing silence too short to trim)
        if a > t: keep.append((t, a))
        t = b
    if t < total_src: keep.append((t, total_src))
    starts, acc = [], 0.0
    for a, b in keep: starts.append(acc); acc += b - a
    duration = acc

    def new(o):  # original time -> edited time
        for (a, b), s in zip(keep, starts):
            if o < a: return s
            if o <= b: return s + (o - a)
        return duration

    filt = [f'[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st={max(0, b - a - 0.01):.3f}:d=0.01[p{k}]'
            for k, (a, b) in enumerate(keep)]
    filt.append(''.join(f'[p{k}]' for k in range(len(keep))) + f'concat=n={len(keep)}:v=0:a=1,highpass=f=80,afftdn=nf=-25,'
                'acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-14:TP=-1.5:LRA=11[out]')
    out = ROOT / 'public/food/narration.m4a'
    out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(SRC), '-filter_complex', ';'.join(filt), '-map', '[out]',
                    '-ar', '48000', '-ac', '1', '-c:a', 'aac', '-b:a', '192k', str(out)], check=True)

    def at(i, word):
        s = segs[i]
        if word is None: return round(new(s['start']), 3)
        if isinstance(word, float): return round(new(word), 3)  # an original time
        w = next(w for w in s['words'] if w['word'].strip().lower().startswith(word.lower()))
        return round(new(w['start']), 3)

    phrases = []
    for i in sorted(CAPS):
        scene, caps = CAPS[i]
        s0, s1 = new(segs[i]['start']), new(segs[i]['end'])
        nxt = new(segs[i + 1]['start']) if i + 1 < len(segs) else duration
        s1 = max(s1, s0 + 0.6)
        s1 = min(s1, nxt) if i + 1 < len(segs) else s1
        L = [len(c) for c in caps]
        tt = s0
        for c, l in zip(caps, L):
            d = (s1 - s0) * l / sum(L)
            phrases.append({'scene': scene, 'start': round(tt, 3), 'end': round(tt + d, 3), 'text': c}); tt += d
    for scene, a0, b0, caps in EXTRA:
        s0, s1 = new(a0), new(b0)
        L = [len(c) for c in caps]
        tt = s0
        for c, l in zip(caps, L):
            d = (s1 - s0) * l / sum(L)
            phrases.append({'scene': scene, 'start': round(tt, 3), 'end': round(tt + d, 3), 'text': c}); tt += d
    phrases.sort(key=lambda p: p['start'])
    data = {'duration': round(duration + 0.4, 3), 'phrases': phrases,
            'steps': {k: [at(i, w) for i, w in v] for k, v in STEPS.items()},
            'cues': {k: at(i, w) for k, (i, w) in CUES.items()}}
    json.dump(data, open(ROOT / 'brand-kit/src/food/voice-timeline.json', 'w'), indent=1)
    print('cuts', len(cuts), 'removed', round(total_src - duration, 2), 'duration', round(duration, 2))


if __name__ == '__main__':
    main()
