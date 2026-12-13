"""Episode 2 voice edit (final recording, 2:57). Every sentence is kept; only long silences are shortened
(no speed-up). Captions are short English phrases with the meaning of each sentence, timed to Whisper segments.

Run:  /opt/video-tools/venv/bin/python -I videos/02-telangana-gi-handicrafts/voice/edit.py
Writes: public/crafts/narration.m4a and brand-kit/src/crafts/voice-timeline.json
(edit-v1.py was the edit of the first, longer recording.)
"""
import json, subprocess, pathlib
import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SRC = HERE / 'crafts-final2-raw.m4a'
SR = 16000
HOP = 0.02
SPEECH_DB = -45      # louder than this = voice
MIN_SIL = 0.55       # silences longer than this are shortened...
KEEP_SIL = 0.42      # ...to this
LEAD = 0.15

# segment -> (scene, [caption phrases])
CAPS = {
    0: ('hook', ['From a small wooden toy…', 'to beautiful silver jewellery']),
    1: ('hook', ['Telangana crafts are not just', 'decorative items']),
    2: ('hook', ['Hundreds of years of history']),
    3: ('hook', ['skills passed down generations']),
    4: ('hook', ['our culture lives in them']),
    5: ('hook', ["Let's explore Telangana's", 'GI-tagged handicrafts!']),
    6: ('nirmal', ['First destination: Nirmal!']),
    7: ('nirmal', ['Famous wooden toys,', 'made from local wood']),
    8: ('nirmal', ['Wood cut into shapes']),
    9: ('nirmal', ['special paste applied,', 'finished smooth']),
    10: ('nirmal', ['then painted in bright colours']),
    11: ('nirmal', ['Birds, animals, fruits…']),
    12: ('nirmal', ['all kinds of Nirmal toys!']),
    13: ('cheriyal', ['Next: Cheriyal!']),
    14: ('cheriyal', ['No TV, no cinema…', 'how were stories told?']),
    15: ('cheriyal', ['Cheriyal scroll paintings!']),
    16: ('cheriyal', ['Red background,', 'on cotton cloth']),
    17: ('cheriyal', ['Ramayanam, Mahabharatam,', 'Puranas']),
    18: ('cheriyal', ['told in beautiful paintings']),
    19: ('cheriyal', ['Storytellers carried these scrolls']),
    20: ('cheriyal', ['to tell stories in villages']),
    21: ('cheriyal', ['Visual storytelling', 'of our elders']),
    22: ('karimnagar', ['Next stop: Karimnagar!']),
    23: ('karimnagar', ['Silver Filigree']),
    24: ('karimnagar', ['Silver drawn into', 'very thin wires']),
    25: ('karimnagar', ['twisted and curled']),
    26: ('karimnagar', ['into flowers, leaves, birds']),
    27: ('karimnagar', ['like lace made of silver!']),
    28: ('karimnagar', ['It takes patience', 'and precision']),
    29: ('karimnagar', ['a lot of it!']),
    30: ('adilabad', ['Next: Adilabad!']),
    31: ('adilabad', ['Dokra: a traditional', 'metal-casting craft']),
    32: ('adilabad', ['A design in wax,', 'then a clay mould']),
    33: ('adilabad', ['Heated, the wax drains out…', 'molten metal poured in']),
    34: ('adilabad', ['Clay broken open…', 'a metal sculpture!']),
    35: ('adilabad', ['This is lost-wax casting!']),
    36: ('pembarthi', ['Next: Pembarthi!']),
    37: ('pembarthi', ['Intricate designs', 'on brass sheets']),
    38: ('pembarthi', ['Mythological figures, floral patterns,', 'motifs, all by hand']),
    39: ('pembarthi', ['Temple decorations,', 'lamps, décor']),
    40: ('hyderabad', ['Last destination: Hyderabad!']),
    41: ('hyderabad', ['Colourful lac bangles', 'of Laad Bazaar, Charminar']),
    42: ('hyderabad', ['Lac heated, colours mixed,', 'shaped into bangles']),
    43: ('hyderabad', ['decorated with', 'stones and beads']),
    44: ('hyderabad', ['A special place in', 'Hyderabad wedding shopping!']),
    45: ('ending', ['From Nirmal toys', 'to Hyderabad lac bangles', 'each with its own identity, history']),
    46: ('ending', ['and tradition']),
    47: ('ending', ['Not just products:', 'symbols of our culture']),
    48: ('ending', ['Support local artisans,', 'preserve our crafts']),
    49: ('ending', ['Our traditions matter,', 'they need our support']),
    50: ('ending', ['See you in the next episode!']),
    51: ('ending', ['Until then, keep exploring Telangana!']),
    52: ('ending', ['Follow Indian State Stories']),
    53: ('ending', ['Thank you!']),
}
# Step cues: (segment, word it starts on, an original time in seconds, or None = segment start)
STEPS = {
    'nirmal': [(7, 'wood,'), (8, None), (9, None), (10, None), (11, None)],
    'cheriyal': [(16, None), (16, 'red'), (17, None), (19, None)],
    'karimnagar': [(24, None), (25, None), (26, None), (28, None)],
    'adilabad': [(32, None), (32, 'clay'), (33, None), (33, 'molten'), (34, None)],
    'pembarthi': [(37, None), (38, None), (39, None)],
    'hyderabad': [(42, None), (42, 135.0), (42, 'prepared'), (43, None)],
}
CUES = {'wooden': (0, 'wooden'), 'silver': (0, 'beautiful'), 'crafts': (1, None), 'next': (50, None), 'until': (51, None)}


def main():
    segs = json.load(open(HERE / 'whisper-final2-en.json'))['segments']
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
    out = ROOT / 'public/crafts/narration.m4a'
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
    data = {'duration': round(duration + 0.4, 3), 'phrases': phrases,
            'steps': {k: [at(i, w) for i, w in v] for k, v in STEPS.items()},
            'cues': {k: at(i, w) for k, (i, w) in CUES.items()}}
    json.dump(data, open(ROOT / 'brand-kit/src/crafts/voice-timeline.json', 'w'), indent=1)
    print('cuts', len(cuts), 'removed', round(total_src - duration, 2), 'duration', round(duration, 2))


if __name__ == '__main__':
    main()
