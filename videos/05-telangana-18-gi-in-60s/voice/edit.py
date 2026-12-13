"""Episode 5 voice edit: every word is kept; only pauses are shortened (no speed-up).
Whisper skipped the first 30 s of the full file, so times come from a second pass on the opening
(whisper-head.json) and the full pass (whisper-en.json); the marks below are original times in seconds.

Run:  /opt/video-tools/venv/bin/python -I videos/05-telangana-18-gi-in-60s/voice/edit.py
Writes: public/all18/narration.m4a and brand-kit/src/all18/voice-timeline.json
"""
import json, subprocess, pathlib
import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SRC = HERE / 'all18-raw.m4a'
SR = 16000
HOP = 0.02
SPEECH_DB = -45
MIN_SIL = 0.4
KEEP_SIL = 0.26
LEAD = 0.15

# (scene id, original start time, English caption lines)
MARKS = [
    ('hook', 0.6, ["In one minute, let's see", "Telangana's 18 GI products"]),
    ('ikat', 5.4, ['Pochampally Ikat:', 'our famous tie-dye saree']),
    ('gadwal', 9.2, ['Gadwal Sarees:', 'cotton body, silk border']),
    ('narayanpet', 13.0, ['Narayanpet Sarees:', 'beautiful checks, temple borders']),
    ('gollabama', 16.9, ['Siddipet Gollabhama:', 'milkmaids on the saree']),
    ('filigree', 20.4, ['Karimnagar Silver Filigree:', 'art from silver wire']),
    ('toys', 24.0, ['Nirmal Toys:', 'made of Poniki wood']),
    ('paintings', 27.6, ['Nirmal Paintings:', 'golden art on a black background']),
    ('cheriyal', 31.9, ['Cheriyal Scrolls']),
    ('dokra', 33.2, ['Adilabad Dokra:', 'traditional lost-wax brass art']),
    ('pembarthi', 39.2, ['Pembarthi Metal Craft:', 'designs on brass']),
    ('lac', 42.6, ['Hyderabad Lac Bangles:', 'colourful bangles of Laad Bazaar']),
    ('haleem', 46.9, ['Hyderabad Haleem:', 'a tasty Ramzan special']),
    ('mango', 51.2, ['Banaganapalle Mangoes:', 'sweet golden mangoes']),
    ('redgram', 54.9, ['Tandur Redgram:', 'our famous kandi pappu']),
    ('chilli', 58.1, ['Warangal Chapata Chilli:', 'a chilli shaped like a tomato']),
    ('durrie', 62.6, ['Warangal Durries:', 'beautiful geometric carpets']),
    ('furniture', 65.9, ['Nirmal Furniture:', 'golden flowers on teak']),
    ('telia', 69.0, ['Telia Rumal:', 'same design on both sides']),
    ('end', 72.7, ['18 products, 18 stories!']),
    ('end', 74.9, ['Tell us your favourite', 'in the comments!']),
    ('end', 77.9, ['Follow for more!']),
]
SPEECH_END = 78.6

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
    out = ROOT / 'public/all18/narration.m4a'
    out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(SRC), '-filter_complex', ';'.join(filt), '-map', '[out]',
                    '-ar', '48000', '-ac', '1', '-c:a', 'aac', '-b:a', '192k', str(out)], check=True)

    phrases, scene_at = [], {}
    for k, (scene, o, caps) in enumerate(MARKS):
        s0 = new(o) + (0.1 if k else 0)
        s1 = new(MARKS[k + 1][1]) if k + 1 < len(MARKS) else new(SPEECH_END)
        scene_at.setdefault(scene, round(new(o), 3))
        L = [len(x) for x in caps]
        tt = s0
        for x, l in zip(caps, L):
            d = (s1 - s0) * l / sum(L)
            phrases.append({'scene': scene, 'start': round(tt, 3), 'end': round(tt + d, 3), 'text': x}); tt += d
    data = {'duration': round(duration + 0.3, 3), 'phrases': phrases, 'starts': scene_at}
    json.dump(data, open(ROOT / 'brand-kit/src/all18/voice-timeline.json', 'w'), indent=1)
    print('cuts', len(cuts), 'removed', round(total_src - duration, 2), 'duration', round(duration, 2))


if __name__ == '__main__':
    main()
