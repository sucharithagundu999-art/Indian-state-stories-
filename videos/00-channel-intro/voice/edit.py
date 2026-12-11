"""Intro voice: trim the silence at both ends (no other cuts: the video follows the full recording),
clean + level the audio, and write the caption phrases and scene cues.

Run from anywhere:  /opt/video-tools/venv/bin/python -I videos/00-channel-intro/voice/edit.py
Writes: public/intro/narration.m4a and brand-kit/src/intro/voice-timeline.json

Times below are in the ORIGINAL recording (intro-raw.m4a). Whisper cannot transcribe Telugu, so captions are
key phrases with the meaning of each sentence (topic words are the words actually said), timed from Whisper.
"""
import json, subprocess, pathlib

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SRC = HERE / 'intro-raw.m4a'
START, END = 2.35, 83.0  # keep ~0.4 s before the first word and ~0.8 s after the last

PHRASES = [  # (scene, start, end, text)
    ('map', 2.78, 4.38, 'India is not just'),
    ('map', 4.38, 7.95, '28 states, 8 union territories'),
    ('stories', 8.46, 10.9, 'Every state has a unique story'),
    ('stories', 11.0, 13.3, 'culture, traditions, geography'),
    ('stories', 13.3, 15.1, 'and interesting stories.'),
    ('stories', 15.62, 16.9, "Let's explore them all."),
    ('welcome', 18.35, 20.3, 'Welcome to Indian State Stories'),
    ('welcome', 20.6, 22.45, 'Every state of India'),
    ('welcome', 22.46, 24.25, 'explored in detail.'),
    ('channel', 24.3, 25.6, 'Explained beautifully,'),
    ('channel', 25.66, 27.95, 'in beautiful animated videos:'),
    ('channel', 28.0, 31.1, 'specialities, history, interesting facts.'),
    ('telangana', 31.84, 33.4, "Let's start with Telangana."),
    ('telangana', 33.66, 36.8, 'Starting from Telangana,'),
    ('telangana', 36.88, 39.1, 'because every state has its own identity,'),
    ('telangana', 39.64, 42.3, 'and Telangana has a special story.'),
    ('topics', 42.57, 43.8, 'Famous places,'),
    ('topics', 43.84, 45.2, 'traditional food,'),
    ('topics', 45.28, 47.0, 'ancient temples,'),
    ('topics', 47.12, 48.6, 'famous festivals,'),
    ('topics', 48.7, 50.4, 'rivers and dams,'),
    ('topics', 50.46, 50.84, 'geography,'),
    ('topics', 50.84, 51.85, 'crops,'),
    ('topics', 51.9, 53.4, 'economy and literature,'),
    ('topics', 53.44, 54.35, 'great leaders'),
    ('topics', 54.38, 55.4, 'and historical events.'),
    ('explore', 55.88, 57.9, 'Each topic in detail,'),
    ('explore', 57.92, 59.4, 'in animated episodes.'),
    ('episode', 61.12, 63.7, 'First episode: Telangana GI tags'),
    ('episode', 63.76, 66.8, 'Famous products of Telangana'),
    ('episode', 66.86, 68.5, 'Why a GI tag?'),
    ('episode', 68.7, 70.9, 'The stories behind them'),
    ('episode', 71.08, 72.9, 'all in episode one.'),
    ('follow', 73.74, 76.1, 'Follow our journey'),
    ('follow', 77.02, 78.8, 'Follow Indian State Stories'),
    ('follow', 78.84, 80.5, 'Oka state, oka story.'),
    ('follow', 80.66, 82.3, "Let's explore India together!"),
]
# When each topic word is said (its picture pops then).
TOPIC_CUES = {
    'places': 42.57, 'food': 43.84, 'temples': 45.28, 'festivals': 47.12, 'rivers': 48.7, 'dams': 49.68,
    'geography': 50.46, 'crops': 50.84, 'economy': 51.9, 'literature': 52.42, 'leaders': 53.44, 'history': 54.38,
    'gi': 62.96,
}
OTHER_CUES = {'states': 4.38, 'uts': 6.16}


def main():
    out = ROOT / 'public/intro/narration.m4a'
    out.parent.mkdir(parents=True, exist_ok=True)
    af = (f'atrim={START}:{END},asetpts=PTS-STARTPTS,highpass=f=80,afftdn=nf=-25,'
          'acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-14:TP=-1.5:LRA=11,'
          f'afade=t=in:d=0.15,afade=t=out:st={END - START - 0.5:.2f}:d=0.5')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(SRC), '-af', af, '-ar', '48000',
                    '-c:a', 'aac', '-b:a', '192k', str(out)], check=True)
    m = lambda t: round(t - START, 3)
    data = {
        'duration': round(END - START, 3),
        'phrases': [{'scene': s, 'start': m(a), 'end': m(b), 'text': t} for s, a, b, t in PHRASES],
        'topics': {k: m(v) for k, v in TOPIC_CUES.items()},
        'cues': {k: m(v) for k, v in OTHER_CUES.items()},
    }
    json.dump(data, open(ROOT / 'brand-kit/src/intro/voice-timeline.json', 'w'), indent=1)
    print('wrote', out, 'duration', data['duration'])


if __name__ == '__main__':
    main()
