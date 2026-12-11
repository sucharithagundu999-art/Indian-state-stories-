// Brand tokens. Inspired by the reference pacing, but with your own color, type and shapes.
export const brand = {
  name: 'Indian State Stories',
  handle: '@indian.state.stories', // Instagram
  bg: 'radial-gradient(circle at 50% 40%, #1E5A8C 0%, #10304F 55%, #061424 100%)', // "night blue" background
  map: '#F3E6C8',        // cream India map
  home: '#FF8A1F',       // orange: the state a video is about
  accent: '#FFD23F',     // "signal yellow": active-word highlight & accents (refs used orange #E1793A)
  text: '#FFFFFF',
  ink: '#0B1020',        // dark pill / panel color
  font: '"Inter Display", Inter, sans-serif',
  captionWeight: 800,
  captionSize: 64,       // px at 1080x1920
  captionY: 0.74,        // caption baseline, fraction of height (above platform UI)
  wordsPerCaption: 3,    // refs: 2-3 words, new caption ~every 0.9 s
  fps: 30,
};
export type Word = {text: string; start: number; end: number}; // seconds (Whisper word timestamps)

// Hand-timed words for drafts (~2.7 words/s). Real videos use Whisper word timings instead.
export const timeWords = (script: string, start = 0.1): Word[] => {
  let t = start;
  return script.split(' ').map((text) => {
    const d = 0.26 + text.length * 0.025 + (/[.,]$/.test(text) ? 0.18 : 0);
    const w = {text, start: t, end: t + d}; t += d + 0.03; return w;
  });
};
