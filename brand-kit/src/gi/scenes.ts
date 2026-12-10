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

const GAP = 0.35; // breath between scenes (s)
export const timeline = (() => {
  let t = 0.15;
  const words: Word[] = [];
  const scenes = SCENES.map((s) => {
    const w = timeWords(s.text, t);
    words.push(...w);
    const start = w[0].start, end = w[w.length - 1].end;
    t = end + GAP;
    return {...s, start, end, words: w};
  });
  const duration = scenes[scenes.length - 1].end + 2.5;
  return {words, scenes, duration};
})();

export const sceneIndex = (id: SceneId) => timeline.scenes.findIndex((s) => s.id === id);
// Time (s) when a word starting with `prefix` is first spoken in scene `id`.
export const cue = (id: SceneId, prefix: string) => {
  const s = timeline.scenes[sceneIndex(id)];
  const w = s.words.find((x) => x.text.toLowerCase().startsWith(prefix.toLowerCase()));
  return w ? w.start : s.start;
};
