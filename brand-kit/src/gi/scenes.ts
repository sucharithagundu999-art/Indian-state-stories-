import {timeWords, Word} from '../brand';

// Narration per scene (keep in sync with videos/01-telangana-gi-tags/script.md).
export const SCENES = [
  {id: 'hook', title: '', text: 'Meeru oka Pochampally saree konnaru anukondi. Kaani adhi nijamaina Pochampally aa? Ee chinna tag cheppesthundhi.'},
  {id: 'what', title: 'GI tag ante?', text: 'Idhe GI tag. Geographical Indication. Oka product oka particular place nunchi vasthe, aa place valle daaniki special quality vasthe, aa product ki ee tag isthaaru.'},
  {id: 'who', title: 'Evaru isthaaru?', text: 'Evaru isthaaru? Chennai lo unna Geographical Indications Registry, GI Act 1999 kinda. Oka vyakthi kaadu, aa ooru producers association apply chesthundhi. Tag 10 years valid, tarvaatha renew cheyyochu.'},
  {id: 'why', title: 'Enduku important?', text: 'Enduku important? Aa region bayata vallu aa peru vaadakoodadhu. Fake products aagipothaayi, weavers ki manchi dhara vasthundhi.'},
  {id: 'telangana', title: 'Telangana GI tags', text: 'Telangana lo Hyderabadi Haleem nunchi sarees varaku chaala GI tags unnayi. Ippudu sarees chuddam.'},
  {id: 'pochampally', title: 'Pochampally Ikat', text: 'Pochampally Ikat, Telangana ki first GI tag. Ikkada design loom meedha kaadu, daaram meedhe vestharu. Daaraanni katti, dye chesi, tarvaatha nesthaaru. Andhuke patterns anchulu konchem blur ga kanipisthaayi.'},
  {id: 'gadwal', title: 'Gadwal', text: 'Gadwal saree. Body cotton leda silk, border and pallu silk, zari tho. Special enti ante, Kupadam ane interlocking weave tho body ni border ki kaluputhaaru.'},
  {id: 'narayanpet', title: 'Narayanpet', text: 'Narayanpet saree. Body meedha checks, contrast zari border. Simple ga untundhi, kaani rich ga kanipisthundhi.'},
  {id: 'gollabhama', title: 'Siddipet Gollabhama', text: 'Siddipet Gollabhama. Kunda pattukunna Golla bhama bomma. Idhi print kaadu, embroidery kaadu, saree lone nesina design.'},
  {id: 'diff', title: 'Difference enti?', text: 'Ante, Pochampally design daaram lo, Gadwal join lo, Narayanpet checks lo, Gollabhama bomma lo.'},
  {id: 'cta', title: '', text: 'Next time saree konetappudu, GI tag check cheyyandi. Follow for more Indian State Stories.'},
] as const;

export type SceneId = (typeof SCENES)[number]['id'];

import voice from './voice-timeline.json';

// Captions are key phrases timed to the narration (see videos/01-telangana-gi-tags/voice/edit.py).
// Each phrase's words share its span in proportion to their length, so the highlight follows the voice.
export const timeline = (() => {
  const groups: Word[][] = voice.phrases.map((p) => {
    const ws = p.text.split(' ');
    const total = ws.reduce((n, w) => n + w.length + 2, 0);
    let t = p.start;
    return ws.map((text) => {
      const d = ((p.end - p.start) * (text.length + 2)) / total;
      const w = {text, start: t, end: t + d}; t += d; return w;
    });
  });
  const words = groups.flat();
  const scenes = SCENES.map((s) => {
    const idx = voice.phrases.map((p, i) => (p.scene === s.id ? i : -1)).filter((i) => i >= 0);
    const w = idx.flatMap((i) => groups[i]);
    return {...s, start: w[0].start, end: w[w.length - 1].end, words: w};
  });
  const duration = voice.duration + 0.8; // stays under 3:00 for Reels/Shorts
  return {words, groups, scenes, duration};
})();
export const sceneIndex = (id: SceneId) => timeline.scenes.findIndex((s) => s.id === id);
// Time (s) when a word starting with `prefix` is first spoken in scene `id`.
export const cue = (id: SceneId, prefix: string) => {
  const s = timeline.scenes[sceneIndex(id)];
  const w = s.words.find((x) => x.text.toLowerCase().startsWith(prefix.toLowerCase()));
  return w ? w.start : s.start;
};
