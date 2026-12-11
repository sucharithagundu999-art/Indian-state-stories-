import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, spring} from 'remotion';
import {brand, Word} from './brand';

// Karaoke captions: short chunks of words; the word being spoken lights up in the accent
// color and gets a small spring "pop" (refs only recolor; the pop is ours).
export const chunk = (words: Word[], n = brand.wordsPerCaption) => {
  // 1) split into phrases at punctuation, 2) split each phrase into balanced groups of <= n words (no orphans)
  const phrases: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) { cur.push(w); if (/[.,!?;:]$/.test(w.text)) { phrases.push(cur); cur = []; } }
  if (cur.length) phrases.push(cur);
  const out: Word[][] = [];
  for (const ph of phrases) {
    const k = Math.ceil(ph.length / n); // e.g. 7 words -> 3 + 2 + 2
    for (let j = 0; j < k; j++) out.push(ph.slice(Math.round((j * ph.length) / k), Math.round(((j + 1) * ph.length) / k)));
  }
  return out;
};

export const Captions: React.FC<{words: Word[]; groups?: Word[][]}> = ({words, groups: given}) => {
  const frame = useCurrentFrame();
  const {fps, height} = useVideoConfig();
  const t = frame / fps;
  const groups = given ?? chunk(words);
  const g = groups.find((c, i) => t >= c[0].start && t < (groups[i + 1]?.[0].start ?? c[c.length - 1].end + 0.4));
  if (!g) return null;
  const enter = spring({frame: frame - Math.round(g[0].start * fps), fps, config: {damping: 200}, durationInFrames: 6});
  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      <div style={{
        position: 'absolute', top: height * brand.captionY, left: 70, right: 70, display: 'flex', flexWrap: 'wrap',
        justifyContent: 'center', columnGap: 24, rowGap: 2, lineHeight: 1.15, textAlign: 'center',
        fontFamily: brand.font, fontWeight: brand.captionWeight, fontSize: brand.captionSize,
        letterSpacing: -0.5, transform: `translateY(${(1 - enter) * 14}px)`, opacity: 0.55 + 0.45 * enter,
      }}>
        {g.map((w, i) => {
          const active = t >= w.start && t < w.end;
          const pop = spring({frame: frame - Math.round(w.start * fps), fps, config: {damping: 12, stiffness: 220}, durationInFrames: 8});
          return (
            <span key={i} style={{
              color: active ? brand.accent : brand.text,
              transform: `scale(${active ? 1 + 0.06 * pop : 1})`, display: 'inline-block',
              textShadow: '0 4px 18px rgba(0,0,0,.45), 0 2px 3px rgba(0,0,0,.6)',
              WebkitTextStroke: `10px ${brand.ink}`, paintOrder: 'stroke fill', // dark outline: readable on any background
            }}>{w.text}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
