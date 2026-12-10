"""Cut narration take 2 to under 3 minutes (cuts only, no speed change) and map key-phrase captions.

Run with the Whisper venv python (needs numpy):
  /opt/video-tools/venv/bin/python -I edit.py
Writes: public/gi/narration.m4a and brand-kit/src/gi/voice-timeline.json (repo root relative).
"""
import json, subprocess, sys, pathlib
import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SRC = HERE / 'narration-take2.m4a'
SR = 16000

# Original-recording times (s). Cuts remove a greeting, restated/summary lines and one duplicate.
CUTS = [
    (2.2, 3.3, 'greeting "Hello andariki" (style: no intro)'),
    (29.7, 32.8, 'restatement after the GI definition'),
    (59.8, 63.6, 'general line before the reasons'),
    (69.5, 73.1, 'repeat of recognition point'),
    (77.6, 79.85, 'summary line of the "why" part'),
    (90.0, 92.05, 'first of two "Pochampalli ikkat cheera"'),
    (93.6, 95.5, '"this saree is known for its specialty"'),
    (110.4, 114.5, '"that is why special beauty" summary'),
    (136.5, 140.5, 'Gadwal summary line'),
    (171.5, 174.9, 'Gollabhama summary line'),
    (190.85, 196.0, '"each saree is unique, artisans\' story" line'),
]
END = 214.6  # last speech

# Key-phrase captions (original times). Paraphrases of what is said, in Telugu-English.
PHRASES = [
    ('hook', 3.3, 6.0, 'Meeru Pochampally saree konnaru'), ('hook', 6.0, 8.7, 'Nijamaina Pochampally aa?'),
    ('hook', 9.0, 12.6, 'Leka fake saree aa?'), ('hook', 12.6, 15.4, 'Theda cheppe chinna gurthu'),
    ('what', 15.5, 17.4, 'Adhe GI tag'), ('what', 17.5, 19.3, 'GI ante?'), ('what', 19.3, 23.3, 'Geographical Indication'),
    ('what', 23.4, 26.6, 'Place valla vachina quality'), ('what', 26.6, 29.7, 'Daaniki GI tag isthaaru'),
    ('who', 34.9, 36.7, 'GI tag evaru isthaaru?'), ('who', 36.9, 39.6, 'GI Registry, Chennai'), ('who', 39.6, 42.6, 'GI Act 1999 prakaram'),
    ('who', 43.8, 46.5, 'Oka vyakthi teesukolemu'), ('who', 46.6, 50.4, 'Producers sangham apply chesthundhi'),
    ('who', 51.4, 54.6, '10 years valid'), ('who', 55.0, 57.3, 'Tarvaatha renew cheyyochu'),
    ('why', 57.4, 59.6, 'GI tag enduku important?'), ('why', 63.7, 67.0, 'Bayati vallu peru vaadakoodadhu'),
    ('why', 67.3, 69.4, 'Chattaparamaina rakshana'), ('why', 73.2, 77.5, 'Weavers ki manchi market dhara'),
    ('telangana', 79.9, 83.5, 'Hyderabadi Haleem nunchi'), ('telangana', 83.5, 86.0, 'Chenetha cheerala varaku GI'),
    ('telangana', 86.1, 89.9, 'Mana Telangana chenetha cheeralu'),
    ('pochampally', 92.1, 93.6, 'Modatiga Pochampally Ikat'), ('pochampally', 95.6, 98.4, 'Saadharanamga nesetappudu design'),
    ('pochampally', 98.6, 100.4, 'Kaani Pochampally Ikat lo'), ('pochampally', 100.4, 105.6, 'Nesaka mundhe daaram meedha design'),
    ('pochampally', 106.0, 108.1, 'Daaram katti, rangulu addi'), ('pochampally', 108.2, 110.3, 'Tarvaatha nesthaaru'),
    ('pochampally', 114.6, 118.4, 'Anchulu konchem blur ga'),
    ('gadwal', 118.9, 120.8, 'Tarvaatha Gadwal cheera'), ('gadwal', 120.9, 124.2, 'Body cotton leda silk'),
    ('gadwal', 124.3, 127.2, 'Anchu, kongu pattu zari tho'), ('gadwal', 127.3, 130.7, 'Asalaina pratyekatha Kupadam'),
    ('gadwal', 130.9, 136.3, 'Interlocking tho kaluputhaaru'),
    ('narayanpet', 140.6, 142.1, 'Ika Narayanpet cheera'), ('narayanpet', 142.1, 146.7, 'Andamaina checks design'),
    ('narayanpet', 146.7, 148.0, 'Contrast zari anchu'), ('narayanpet', 148.0, 152.5, 'Simple ga, kaani rich ga'),
    ('gollabhama', 152.6, 156.2, 'Siddipet Gollabhama cheera'), ('gollabhama', 156.3, 159.2, 'Gollabhama bomma'),
    ('gollabhama', 159.3, 164.4, 'Thala meedha kunda tho'), ('gollabhama', 164.5, 166.6, 'Print kaadu'),
    ('gollabhama', 166.7, 167.9, 'Embroidery kaadu'), ('gollabhama', 168.0, 171.4, 'Nesetappude vachina akruthi'),
    ('diff', 175.0, 179.2, 'Naalugu cheerala theda'), ('diff', 179.3, 182.0, 'Pochampally daaram lo design'),
    ('diff', 182.2, 184.6, 'Gadwal Kupadam join'), ('diff', 184.8, 187.3, 'Narayanpet checks design'),
    ('diff', 187.4, 190.8, 'Gollabhama bomma'),
    ('cta', 196.1, 203.4, 'Saree konetappudu GI gurthimpu chudandi'), ('cta', 203.8, 209.0, 'Mana chenetha kalakarulaki support'),
    ('cta', 209.0, 214.5, 'Follow Indian State Stories'),
]

def load():
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(SRC), '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768

def snap(x, t, win=0.35):
    """Move a cut point to the quietest 20 ms within +-win seconds."""
    hop = int(0.02 * SR)
    a, b = int((t - win) * SR), int((t + win) * SR)
    seg = x[max(a, 0):b]
    e = [float(np.mean(seg[i:i + hop] ** 2)) for i in range(0, len(seg) - hop, hop)]
    return max(a, 0) / SR + int(np.argmin(e)) * hop / SR + 0.01

def main():
    x = load()
    cuts = [(snap(x, a), snap(x, b), why) for a, b, why in CUTS]
    keeps, t = [], snap(x, 1.9, 0.3)
    for a, b, _ in cuts:
        keeps.append((t, a)); t = b
    keeps.append((t, END + 0.25))
    # map original -> edited time
    def m(o):
        acc = 0.0
        for a, b in keeps:
            if o < a: return acc
            if o <= b: return acc + (o - a)
            acc += b - a
        return acc
    total = sum(b - a for a, b in keeps)
    # audio: keep ranges, 15 ms fades at joins, clean-up and loudness to -14 LUFS
    out = ROOT / 'public' / 'gi'; out.mkdir(parents=True, exist_ok=True)
    parts = ''.join(f'[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st={b - a - 0.015:.3f}:d=0.015[k{i}];'
                    for i, (a, b) in enumerate(keeps))
    chain = (parts + ''.join(f'[k{i}]' for i in range(len(keeps))) + f'concat=n={len(keeps)}:v=0:a=1,'
             'highpass=f=80,afftdn=nr=10:nf=-45,acompressor=threshold=-20dB:ratio=3:attack=10:release=150,'
             'loudnorm=I=-14:LRA=7:TP=-1.5[o]')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(SRC), '-filter_complex', chain, '-map', '[o]',
                    '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', str(out / 'narration.m4a')], check=True)
    phrases = [{'scene': s, 'start': round(m(a), 3), 'end': round(m(b), 3), 'text': txt} for s, a, b, txt in PHRASES]
    json.dump({'duration': round(total, 3), 'phrases': phrases}, open(ROOT / 'brand-kit/src/gi/voice-timeline.json', 'w'), indent=1)
    print(f'kept {total:.1f}s of {END - 1.9:.1f}s speech')
    for a, b, why in cuts: print(f'  cut {a:6.1f}-{b:6.1f} ({b - a:4.1f}s)  {why}')

if __name__ == '__main__':
    main()
