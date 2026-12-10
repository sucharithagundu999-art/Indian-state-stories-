# Indian State Stories: style ("my taste")

Page: Indian State Stories (handle placeholder @indianstatestories). One story about an Indian state per video.
Language: Telugu-English, romanised captions. Accent: signal yellow #FFD23F. Visuals: 3D scenes rendered in code (Remotion + three.js).

Learned from two reference videos (3D explainers: submarine, 92 s; dam, 118 s).
Keep their rhythm and structure; change everything people recognise.

## Format
- 9:16 vertical, 1080x1920, 30 fps, 90–120 s.
- No intro, no logo sting. Narration and captions start on frame 1.
- No hard cuts before the end card: one continuous camera (glide, push, orbit, fly-through).

## Pacing (measured)
- New caption about every 0.9 s (median 0.83 s and 0.97 s; middle half 0.7–1.1 s).
- 2–3 words per caption, split at phrase breaks, balanced (7 words = 3+2+2).
- Speech about 165 words a minute (estimate).
- Loudness -14 LUFS, loudness range about 2.3 LU: very even, music always under the voice.

## Captions (ours)
- Inter Display ExtraBold, 64 px, white, two-layer shadow, centred, 74% down.
- Word being spoken: accent colour #FFD23F + spring pop to 108%.
- Caption enters with a 14 px rise and fade (0.2 s).
- Never use the references' orange (#E1793A) or their rounded font.

## Graphics (ours)
- Callout: yellow dot on the part, white line draws out, dark #0B1020 pill with yellow left edge, white capitals.
- Readout: big counting number + eased progress bar (e.g. depth, height, speed).
- Handle once, top left, 55% white.

## Colour
- Each topic sets its own world (ocean blues, sky/river/grass…).
- Brand constants: accent #FFD23F, white text, ink #0B1020.

## Script formula
1. Hook (0–2 s): cast the viewer as the builder. "Imagine you want to build…"
2. Build (2–80 s): one problem, one fix, one labelled part per sentence. "But…" leads to the next.
3. Payoff (last ~10 s): "Congratulations, you just built a …" + one surprising real fact.
4. CTA (last 3 s): one ask, calm wide shot.

## Voice & sound
- The user's own voice; conversational, short sentences.
- Music bed all the way through, 18–22 dB under the voice; owned or licensed only.
- Captions: script first, then Whisper only for word timings; check spelling by hand.

## Not a copy
- Own name, handle, logo, accent, typeface, label shape, topics, scripts, 3D assets, music.
- Never reuse reference footage, music or wording.

## Code
Remotion components in brand-kit/src (brand.ts holds every token).
Render: npx remotion render brand-kit/src/index.ts BrandDemo out.mp4 --browser-executable=<chrome-headless-shell path>

## 3D
- brand-kit/src/Monument3D.tsx is the template: ThreeCanvas scene, shared cameraAt(frame) path, labels projected from 3D points.
- Render 3D with: --gl=swangle (software GL works in this container).
- Signature shot (planned): India map with the story's state rising out of it, yellow edge.
  Map data must show official Survey of India borders and allow commercial use. Not chosen yet.
