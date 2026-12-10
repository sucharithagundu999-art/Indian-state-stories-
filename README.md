# Indian State Stories

Faceless 9:16 explainer videos in Telugu-English, made with code: Remotion + three.js for 3D scenes,
Whisper for caption timing, FFmpeg for audio and encoding.

- `STYLE.md`: the style rules (pacing, captions, colour, motion, script formula, voice).
- `brand-kit/src/`: brand tokens and Remotion components (Captions, Callout, Readout, Monument3D, Demo).
- `style-guide/`: the style guide page and its sample clip.
- `hf-test/`, `remotion-test/`: tool test projects.

## Setup
```
npm install
python3 -m venv .venv && .venv/bin/pip install openai-whisper yt-dlp
# FFmpeg from your OS package manager
```

## Render
```
npx remotion render brand-kit/src/index.ts Monument3D out/monument.mp4 --gl=swangle
```
(In the cloud container, add `--browser-executable=` pointing at the preinstalled chrome-headless-shell.)
