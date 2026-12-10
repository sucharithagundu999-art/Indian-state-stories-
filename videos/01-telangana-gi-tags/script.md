# Video 01: Telangana GI tags (sarees)

Draft script in Telugu-English. **Please fix any Telugu wording so it sounds like you**: the captions
come from this text, so change it here and in `scenes.ts` together (or record first and re-time with Whisper).

Target: about 2 minutes at ~165 words a minute. Scene names match the 3D stages in `scenes.ts`.

| # | Scene | Narration |
|---|---|---|
| 1 | Hook | Meeru oka Pochampally saree konnaru anukondi. Kaani adhi nijamaina Pochampally aa? Ee chinna tag cheppesthundhi. |
| 2 | What is GI | Idhe GI tag. Geographical Indication. Oka product oka particular place nunchi vasthe, aa place valle daaniki special quality vasthe, aa product ki ee tag isthaaru. |
| 3 | Who gives it | Evaru isthaaru? Chennai lo unna Geographical Indications Registry, GI Act 1999 kinda. Oka vyakthi kaadu, aa ooru producers association apply chesthundhi. Tag 10 years valid, tarvaatha renew cheyyochu. |
| 4 | Why it matters | Enduku important? Aa region bayata vallu aa peru vaadakoodadhu. Fake products aagipothaayi, weavers ki manchi dhara vasthundhi. |
| 5 | Telangana | Telangana lo Hyderabadi Haleem nunchi sarees varaku chaala GI tags unnayi. Ippudu sarees chuddam. |
| 6 | Pochampally Ikat | Pochampally Ikat, Telangana ki first GI tag. Ikkada design loom meedha kaadu, daaram meedhe vestharu. Daaraanni katti, dye chesi, tarvaatha nesthaaru. Andhuke patterns anchulu konchem blur ga kanipisthaayi. |
| 7 | Gadwal | Gadwal saree. Body cotton leda silk, border and pallu silk, zari tho. Special enti ante, Kupadam ane interlocking weave tho body ni border ki kaluputhaaru. |
| 8 | Narayanpet | Narayanpet saree. Body meedha checks, contrast zari border. Simple ga untundhi, kaani rich ga kanipisthundhi. |
| 9 | Siddipet Gollabhama | Siddipet Gollabhama. Kunda pattukunna Golla bhama bomma. Idhi print kaadu, embroidery kaadu, saree lone nesina design. |
| 10 | Difference | Ante, Pochampally design daaram lo, Gadwal join lo, Narayanpet checks lo, Gollabhama bomma lo. |
| 11 | Payoff + CTA | Next time saree konetappudu, GI tag check cheyyandi. Follow for more Indian State Stories. |

## Final version (voice take 2)
The narration was recorded in the speaker's own words (fuller Telugu), not word for word from the table above.
- Recording: `voice/narration-take2.m4a` (3:36). Edited to **2:59** with cuts only (no speed change) by `voice/edit.py`,
  which writes `public/gi/narration.m4a` (-14 LUFS) and `brand-kit/src/gi/voice-timeline.json`.
- Captions are **key phrases** (meaning of each sentence in Telugu-English), not word-for-word, because Whisper cannot
  transcribe Telugu reliably. Edit the phrases or cut points in `edit.py` and re-run it, then re-render.
- Cuts (original times): greeting 0:02; restatement 0:30; general line 1:00; repeat 1:10; summary 1:18;
  duplicate "Pochampalli ikkat cheera" 1:30; 1:34 line; Pochampally summary 1:51; Gadwal summary 2:17;
  Gollabhama summary 2:51; "each saree is unique" 3:11.
- The ending captions (2:41 onward in the edit) are a best guess at the meaning: please check them.

## Recording your voice
1. Read the narration column top to bottom in one take, at a steady pace (about 2 minutes).
   Phone voice memo is fine: quiet room, phone ~20 cm from your mouth, no music.
2. Upload the recording in a session and ask: "Sync the GI tags video to my voice."
   Whisper gives the word timings, the captions and 3D cues follow your pace, and the mix is set to -14 LUFS.
3. The current preview uses estimated timings (~2.7 words/s) and has no audio.

## Fact notes (checked against these sources)
- GI Registry is in Chennai with all-India jurisdiction; GI Act 1999; registration valid 10 years, renewable.
  [IP India: registration process](https://ipindia.gov.in/GI/the_registration_process_gi),
  [IP India: filing process](https://ipindia.gov.in/gi-filing-process-step-by-step)
- Applicants are associations of producers / organisations / authorities, not individuals. (IP India, same pages)
- Pochampally Ikat was Telangana's first GI product; ikat = yarn tied and dyed before weaving.
  [Telangana Today list](https://telanganatoday.com/heres-the-list-of-gi-tagged-products-from-telangana),
  [Incredible India](https://www.incredibleindia.gov.in/en/telangana/pochampally-ikat)
- Gadwal: Kupadam interlocked weft joins body to silk/zari border and pallu.
  [NIFT Hyderabad annexure](https://www.nift.ac.in/hyderabad/sites/hyderabad/files/inline-files/ANNEXURE%20-%20Registered%20Geographical%20Indications%20from%20Telangana%20and%20Andra%20Pradesh%20States.pdf),
  [Telangana360](https://www.telangana360.com/2024/02/telangana-geographical-indication-gi.html)
- Narayanpet: checked patterns, zari borders. [india.gov.in ODOP](https://www.india.gov.in/explore-india/odop/details/narayanpet-handloom-sarees)
- Siddipet Gollabhama: milkmaid motif woven (not printed or embroidered), cotton.
  [HEPC Telangana GI handloom](https://hepcindia.com/gihandloom_products/Telangana.html)
- Hyderabadi Haleem has a GI tag. [Siasat](https://www.siasat.com/from-hyderabad-haleem-to-lac-bangles-telanganas-gi-tagged-products-2986254)

Left out on purpose: registration years for Gadwal, Narayanpet and Telia Rumal (sources disagree),
and an exact count of Telangana GI tags (it keeps growing; 15 as of Nov 2023 per Telangana Today).
