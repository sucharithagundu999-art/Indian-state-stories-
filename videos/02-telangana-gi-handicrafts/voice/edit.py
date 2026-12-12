"""Episode 2 voice edit: the recording (4:33, full original script) is cut to under 3:00 WITHOUT speeding up.
Kept sentences are joined with short natural pauses; every place name, process step and craft stays.

Run:  /opt/video-tools/venv/bin/python -I videos/02-telangana-gi-handicrafts/voice/edit.py
Writes: public/crafts/narration.m4a and brand-kit/src/crafts/voice-timeline.json

Segment times come from Whisper (whisper-en.json). Whisper cannot transcribe Telugu, so captions are key phrases
with the meaning of each sentence (place and craft names as said). Edit KEEP / captions below and re-run.
"""
import json, subprocess, pathlib
import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SRC = HERE / 'crafts-raw.m4a'
SR = 16000
GAP = 0.32  # pause between kept sentences (s)

# segment index -> (scene, [caption phrases]).  Segments not listed are cut.
KEEP = {
    0: ('hook', ['Oka chinna wooden bomma nunchi…', 'oka beautiful silver jewellery varaku']),
    1: ('hook', ['Telangana crafts are not just', 'decorative items']),
    5: ('hook', ["Today: Telangana's", 'GI-tagged handicrafts!']),
    6: ('nirmal', ['First destination: Nirmal!']),
    8: ('nirmal', ['Famous for wooden toys']),
    9: ('nirmal', ['made from local Poniki wood']),
    10: ('nirmal', ['Cut into shapes,', 'small pieces joined']),
    11: ('nirmal', ['then a tamarind-seed', 'and sawdust paste']),
    12: ('nirmal', ['Dried, smoothed,', 'painted in bright colours']),
    14: ('nirmal', ['Birds, animals, fruits…', 'Nirmal toys!']),
    15: ('cheriyal', ['Next: Cheriyal!']),
    16: ('cheriyal', ['No television, no cinema…', 'how were stories told?']),
    17: ('cheriyal', ['Cheriyal scroll paintings!']),
    18: ('cheriyal', ['Painted on cotton', 'or khadi cloth']),
    19: ('cheriyal', ['Red background, bright colours,', 'traditional characters']),
    20: ('cheriyal', ['telling stories']),
    21: ('cheriyal', ['Ramayanam, Mahabharatam,', 'Puranas']),
    24: ('cheriyal', ['Storytellers carried these scrolls', 'from village to village']),
    26: ('karimnagar', ['Next stop: Karimnagar!']),
    27: ('karimnagar', ['Silver Filigree:', 'a delicate metal craft']),
    29: ('karimnagar', ['Silver drawn into', 'very thin wires']),
    30: ('karimnagar', ['twisted and curled', 'into tiny patterns']),
    31: ('karimnagar', ['Flowers, leaves, birds…']),
    35: ('adilabad', ['Next: Adilabad!']),
    36: ('adilabad', ['Dokra: an ancient', 'metal-casting craft']),
    37: ('adilabad', ['The secret?', 'Lost-wax casting!']),
    38: ('adilabad', ['First, a design in wax']),
    39: ('adilabad', ['A clay mould around it']),
    40: ('adilabad', ['Heated, the wax', 'drains out']),
    41: ('adilabad', ['leaving a hollow', 'in the shape of the design']),
    42: ('adilabad', ['Molten metal', 'poured in']),
    43: ('adilabad', ['Cooled, the clay is broken…', 'a metal sculpture!']),
    46: ('pembarthi', ['Next: Pembarthi,', 'Jangaon district!']),
    47: ('pembarthi', ['Pembarthi Metal Craft:', 'traditional brass artwork']),
    48: ('pembarthi', ['Intricate designs', 'by hand on brass sheets']),
    49: ('pembarthi', ['Mythological figures,', 'floral patterns, motifs']),
    51: ('pembarthi', ['Temple decorations,', 'lamps, decor']),
    54: ('hyderabad', ['Last destination:', 'Hyderabad!']),
    55: ('hyderabad', ['Hyderabad Lac Bangles']),
    56: ('hyderabad', ['Laad Bazaar,', 'near Charminar']),
    57: ('hyderabad', ['These colourful', 'lac bangles']),
    58: ('hyderabad', ['made from natural lac,', 'a resin']),
    59: ('hyderabad', ['Lac heated,', 'colours mixed']),
    60: ('hyderabad', ['shaped into bangles']),
    61: ('hyderabad', ['decorated with', 'stones and beads']),
    63: ('hyderabad', ['A special place in', 'Hyderabad wedding shopping']),
    65: ('ending', ['From Nirmal toys', 'to Hyderabad lac bangles']),
    66: ('ending', ['every craft has its own', 'identity, history, tradition']),
    68: ('ending', ['Appreciate and support', 'local artisans!']),
    71: ('ending', ['Next episode:', 'GI food & agriculture']),
    72: ('ending', ['Until then, keep exploring Telangana!', 'Follow Indian State Stories']),
}
# Step cues: (segment, original time of the cue word, or None = segment start)
STEPS = {
    'nirmal': [(9, None), (10, None), (11, 37.74), (12, 41.78), (14, None)],
    'cheriyal': [(18, None), (19, None), (21, None), (24, None)],
    'karimnagar': [(29, None), (30, None), (31, None)],
    'adilabad': [(38, None), (39, None), (40, None), (42, None), (43, None)],
    'pembarthi': [(47, 177.08), (48, None), (51, None)],
    'hyderabad': [(59, None), (59, 220.32), (60, None), (61, None)],
}
CUES = {'wooden': (0, 1.02), 'silver': (0, 2.82), 'crafts': (1, None), 'next': (71, None), 'until': (72, None)}


def audio():
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(SRC), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def snap(x, t, side, win=0.3):
    """Move a cut point to the quietest 20 ms within `win` on the outer side of the sentence."""
    a, b = (t - win, t + 0.05) if side == 'start' else (t - 0.05, t + win)
    a, b = max(0, int(a * SR)), min(len(x), int(b * SR))
    hop = int(0.02 * SR)
    best, bt = 1e9, t
    for i in range(a, b - hop, hop // 2):
        e = float(np.mean(x[i:i + hop] ** 2))
        if e < best: best, bt = e, (i + hop / 2) / SR
    return bt


def main():
    segs = json.load(open(HERE / 'whisper-en.json'))['segments']
    x = audio()
    idx = sorted(KEEP)
    ranges = []  # (orig_start, orig_end, seg)
    for i in idx:
        s, e = segs[i]['start'], segs[i]['end']
        ranges.append([snap(x, s, 'start'), snap(x, e, 'end'), i])
    # merge neighbours that were consecutive in the recording and close together (keeps natural flow)
    merged = []
    for r in ranges:
        if merged and merged[-1][2][-1] == r[2] - 1 and r[0] - merged[-1][1] < 0.45:
            merged[-1][1] = r[1]; merged[-1][2].append(r[2])
        else:
            merged.append([r[0], r[1], [r[2]]])
    # new timeline
    t, pieces, segmap = 0.35, [], {}
    for a, b, ids in merged:
        pieces.append((a, b, t))
        for i in ids:
            segmap[i] = (a, t)  # orig -> new offset: new = t + (orig - a)
        t += (b - a) + GAP
    total = t - GAP + 0.6
    new = lambda i, orig: segmap[i][1] + (orig - segmap[i][0])

    # audio: trim each piece, short fades, concatenate with silence between
    parts, filt = [], []
    for n, (a, b, _) in enumerate(pieces):
        filt.append(f'[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={b - a - 0.03:.3f}:d=0.03,'
                    f'apad=pad_dur={GAP if n < len(pieces) - 1 else 0.6}[p{n}]')
        parts.append(f'[p{n}]')
    filt.append(f'anullsrc=r=48000:cl=mono,atrim=0:0.35[lead]')
    filt.append('[lead]' + ''.join(parts) + f'concat=n={len(parts) + 1}:v=0:a=1,highpass=f=80,afftdn=nf=-25,'
                'acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-14:TP=-1.5:LRA=11[out]')
    out = ROOT / 'public/crafts/narration.m4a'
    out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(SRC), '-filter_complex', ';'.join(filt), '-map', '[out]',
                    '-ar', '48000', '-ac', '1', '-c:a', 'aac', '-b:a', '192k', str(out)], check=True)

    phrases = []
    for i in idx:
        scene, caps = KEEP[i]
        s0, s1 = new(i, segs[i]['start']), new(i, segs[i]['end'])
        lens = [len(c) for c in caps]
        tt = s0
        for c, L in zip(caps, lens):
            d = (s1 - s0) * L / sum(lens)
            phrases.append({'scene': scene, 'start': round(tt, 3), 'end': round(tt + d, 3), 'text': c}); tt += d
    cue = lambda i, o: round(new(i, segs[i]['start'] if o is None else o), 3)
    data = {'duration': round(total, 3), 'phrases': phrases,
            'steps': {k: [cue(i, o) for i, o in v] for k, v in STEPS.items()},
            'cues': {k: cue(i, o) for k, (i, o) in CUES.items()}}
    json.dump(data, open(ROOT / 'brand-kit/src/crafts/voice-timeline.json', 'w'), indent=1)
    print('pieces', len(pieces), 'duration', round(total, 2))


if __name__ == '__main__':
    main()
