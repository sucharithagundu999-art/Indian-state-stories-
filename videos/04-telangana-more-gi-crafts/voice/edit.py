"""Episode 4 voice edit: every sentence is kept; only long silences are shortened (no speed-up).
Captions are short English phrases with the meaning of each sentence, timed to Whisper segments.

Run:  /opt/video-tools/venv/bin/python -I videos/04-telangana-more-gi-crafts/voice/edit.py
Writes: public/more/narration.m4a and brand-kit/src/crafts4/voice-timeline.json
"""
import json, subprocess, pathlib
import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SRC = HERE / 'more-raw.m4a'
SR = 16000
HOP = 0.02
SPEECH_DB = -45
MIN_SIL = 0.55
KEEP_SIL = 0.42
LEAD = 0.15

CAPS = {
    0: ('hook', ['In our Telangana GI tags journey,', "we've met many special products"]),
    1: ('hook', ["Now, the last 3 GI-tagged crafts", 'of our journey!']),
    2: ('hook', ['Imagine: a simple cotton thread', 'becomes a beautiful carpet…']),
    3: ('hook', ['a wooden block', 'becomes royal furniture…']),
    4: ('hook', ['and a few threads weave a cloth', 'with the same design on both sides!']),
    5: ('hook', ["All of this is our Telangana", "artisans' creativity!"]),
    6: ('hook', ["Let's see these 3 special crafts!"]),
    8: ('durrie', ['First, to Warangal!']),
    9: ('durrie', ['A plain cotton thread', 'turns into many colours']),
    10: ('durrie', ['On traditional looms, weavers', 'interweave the threads one by one', 'into beautiful geometric patterns']),
    12: ('durrie', ['So many designs and colours', 'in one carpet:', "it's amazing!"]),
    14: ('durrie', ['Shatranji designs and prayer rugs', 'are famous here too']),
    15: ('durrie', ['Warangal Durries:', 'GI tag in 2018!']),
    16: ('furniture', ['Next stop:', 'Nirmal furniture!']),
    17: ('furniture', ["Now let's see", 'a wooden masterpiece!']),
    18: ('furniture', ['In Nirmal, artists turn ordinary wood', 'into beautiful furniture']),
    19: ('furniture', ['Intricate carving on teak, smooth finish,', 'golden floral paintings…']),
    20: ('furniture', ['together they give the furniture', 'a royal look!']),
    21: ('furniture', ['This traditional craft', 'got its GI tag in 2008']),
    22: ('telia', ['Our final craft', 'is a little different!']),
    23: ('telia', ["Telia Rumal's magic?", 'Almost the same design on both sides!']),
    24: ('telia', ['Cotton yarn gets a traditional oil treatment,', 'patterns made with tie-dye…']),
    25: ('telia', ['then warp and weft', 'are woven together']),
    26: ('telia', ['Red, black and white:', 'its identity']),
    27: ('telia', ['Telia Rumal:', 'GI registration in 2021!']),
    28: ('ending', ['A thread or a piece of wood…', 'in Telangana hands, it becomes art!']),
    29: ('ending', ["Let's encourage our artisans", 'and pass our heritage on!']),
    30: ('ending', ['Until then, keep exploring Telangana!']),
    31: ('ending', ['Follow Indian State Stories!']),
}
EXTRA = []
# (segment, word it starts on, an original time in seconds, or None = segment start)
STEPS = {
    'durrie': [(9, 'different'), (10, None), (10, 'geometric'), (14, None), (15, '2018')],
    'furniture': [(18, 'ordinary'), (19, 'intricate'), (19, 'smooth'), (19, 'golden'), (21, '2008')],
    'telia': [(23, 82.4), (24, 'oil'), (24, 'tie'), (25, None), (26, None), (27, '2021')],
}
CARDS = {
    'durrie': [(9, None), (10, None), (14, 'player')],
    'furniture': [(19, None), (19, 'paintings'), (20, 'royal')],
    'telia': [(23, None), (25, None)],
}
CUES = {'learned': (0, 'learned'), 'last': (1, None), 'thread': (2, 'thread'), 'carpet': (2, 'carpet'), 'royal': (3, 'royal'),
        'both': (4, 'weave'), 'three': (6, '3'), 'series': (29, 'heritage'), 'until': (30, None)}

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
    out = ROOT / 'public/more/narration.m4a'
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
            'cards': {k: [at(i, w) for i, w in v] for k, v in CARDS.items()},
            'cues': {k: at(i, w) for k, (i, w) in CUES.items()}}
    json.dump(data, open(ROOT / 'brand-kit/src/crafts4/voice-timeline.json', 'w'), indent=1)
    print('cuts', len(cuts), 'removed', round(total_src - duration, 2), 'duration', round(duration, 2))


if __name__ == '__main__':
    main()
