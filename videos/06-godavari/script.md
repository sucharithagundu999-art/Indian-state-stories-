# Episode 6 — Godavari (anime style, 60 s)

Silent draft: `preview-silent.mp4`. Composition: `Godavari` (brand-kit/src/godavari).

| Time | Scene | Narration (Telugu) | Visual |
|---|---|---|---|
| 0–7 s | Origin | తన ప్రయాణాన్ని మహారాష్ట్రలో మొదలుపెట్టి… | Sunrise mountains, mist, pine forest, small stream, birds. Text: ఒక నది ప్రయాణం… |
| 7–14 s | Title | తెలంగాణ నేలను తాకుతూ… లక్షలాది ప్రజల జీవితాలకు ఆధారంగా నిలిచిన నది… గోదావరి! | Aerial farmland, big river, title గోదావరి |
| 14–22 s | India map | గోదావరి నది మహారాష్ట్రలోని త్రయంబకేశ్వర్ దగ్గర పుట్టి… | India map, Maharashtra highlighted, Trimbakeshwar dot, river drawn to the Bay of Bengal |
| 22–32 s | Holy towns | బాసర నుంచి ధర్మపురి వరకు… కాళేశ్వరం నుంచి భద్రాచలం వరకు… | Basara, Dharmapuri, Kaleshwaram, Bhadrachalam temples with a mini map |
| 32–40 s | Tributaries | ప్రాణహిత, మంజీరా, మానేరు వంటి ఉపనదులు… | Telangana map, tributaries join one by one |
| 40–51 s | Paddy | వ్యవసాయానికి నీరు అందించడమే కాకుండా… | Golden paddy fields, farmers, village, women with pots, boat |
| 51–60 s | Grand | ఒక నది… ఎన్నో ప్రాంతాలు… లక్షలాది జీవితాలు! ఇదే మన తెలంగాణ జీవనాడి గోదావరి! | Aerial forest river, temple island, మన తెలంగాణ – మన గర్వం, follow card |

Sources: India and state borders from DataMeet (Survey of India based), rivers from Natural Earth.
The Manjira and Maneru courses are drawn approximately (joining at Kandakurthi and near Narmala).
Font: Noto Sans Telugu (SIL OFL).

---

## 3D satellite version (`preview-3d.mp4`, composition `GodavariEarth`)

Real terrain fly-overs in the style of the reference reel. Only key points on screen, no running captions. Same 7-scene timing, so the same voice works.

| Time | Shot | On screen |
|---|---|---|
| 0–7 s | Descend over the Western Ghats to Brahmagiri | ఒక నది ప్రయాణం… / WHERE IT BEGINS · pin TRIMBAKESHWAR |
| 7–14 s | Follow the wide river near Kaleshwaram | గోదావరి · GODAVARI · DAKSHIN GANGA |
| 14–22 s | Whole basin, river draws to the sea | counter 1,465 km · MAHARASHTRA / TELANGANA / ANDHRA PRADESH / BAY OF BENGAL · 2nd LONGEST RIVER IN INDIA |
| 22–32 s | Basara, Dharmapuri, Kaleshwaram, Bhadrachalam (2.5 s each) | pin with Telugu + English name and temple |
| 32–40 s | Telangana, tributaries join | ఉపనదులు TRIBUTARIES · Manjira, Maneru, Pranahita |
| 40–51 s | Low over the fields | Water for farms · Drinking water · Livelihoods |
| 51–60 s | Bhadrachalam fly-over, pull back | ఒక నది… ఎన్నో ప్రాంతాలు… లక్షలాది జీవితాలు! · మన తెలంగాణ జీవనాడి గోదావరి · follow card |

Data: `build_3d.py` downloads Sentinel-2 cloudless 2020 imagery (EOX, CC BY 4.0) and AWS Terrain Tiles into `public/gv3d/`.
Credit is shown on the end card; also add it to the post caption:
"Imagery: Sentinel-2 cloudless by EOX (contains modified Copernicus Sentinel data 2020)".
Heights are exaggerated (x2–x14) so the relief reads on a phone.

---

## Story version (`preview-story.mp4`, 70 s) — user's script, with a glowing drop travelling through every scene

| Time | Voice (user's script) | On screen |
|---|---|---|
| 0–7 s | మహారాష్ట్రలోని బ్రహ్మగిరి పర్వతాల దగ్గర ఒక చిన్న ప్రవాహంగా మొదలైన ఈ నది… | Satellite descent, pin BRAHMAGIRI HILLS, drop appears → painted spring → stream ("ఒక చిన్న ప్రవాహం…") |
| 7–11 s | కాలక్రమేణా మహానదిగా మారింది. | Painted big river, title గోదావరి |
| 11–14.5 s | ఇంతకీ ఈ నది ప్రయాణం ఎంత దూరమో తెలుసా? | Kaleshwaram fly-over, "ఈ ప్రయాణం ఎంత దూరం?" |
| 14.5–21 s | సుమారు 1,465 కిలోమీటర్లు ప్రయాణించి… చివరికి బంగాళాఖాతంలో కలుస్తుంది. | Map, drop rides the line to the sea, counter 1,465 km |
| 21–24 s | ఈ ప్రయాణంలో గోదావరి ఎన్నో పవిత్ర క్షేత్రాలను తాకుతుంది. | Four temple pins pop on the map, "ఎన్నో పవిత్ర క్షేత్రాలు" |
| 24–34 s | బాసరలో జ్ఞాన సరస్వతి… ధర్మపురిలో లక్ష్మీనరసింహ స్వామి… కాళేశ్వరం నుంచి భద్రాచలం వరకు ఎన్నో ఆధ్యాత్మిక ప్రదేశాలకు ఈ నది ప్రత్యేక గుర్తింపు తీసుకొచ్చింది. | Basara, Dharmapuri, Kaleshwaram, Bhadrachalam (satellite pin → painted temple) |
| 34–37.5 s | మరి ఇంతటి విశాలమైన నదికి నీరు ఎక్కడి నుంచి వస్తుంది? | Map, "నీరు ఎక్కడి నుంచి వస్తుంది?" |
| 37.5–46 s | ప్రాణహిత, మంజీరా, మానేరు వంటి ఉపనదులు గోదావరిలో కలుస్తూ… దాని నదీ వ్యవస్థను మరింత విస్తరింపజేస్తాయి. | Tributaries draw in blue → painted valley |
| 46–50.5 s | ఒక నది వల్ల ఒక ప్రాంతం ఎలా అభివృద్ధి చెందుతుందో గోదావరిని చూస్తే అర్థమవుతుంది. | Fields fly-over, "ఒక నది… ఒక ప్రాంతం అభివృద్ధి" |
| 50.5–57 s | పొలాలకు సాగునీరు… ప్రజలకు తాగునీరు… ఎన్నో కుటుంబాలకు జీవనోపాధి! | Painted paddy, 3 key points |
| 57–63 s | పర్వతాల్లో మొదలై… ఎన్నో ప్రాంతాలను కలుపుతూ… లక్షలాది జీవితాలకు ఆధారంగా నిలిచిన ఈ నది… | Painted river at dusk |
| 63–70 s | గోదావరి కేవలం ఒక నది కాదు… మన తెలంగాణ జీవనాడి! | Map pull-back, drop reaches the sea and glows, follow card |

---

## Voice version (final-voice.mp4, 119 s) — synced to the user's narration (17 Dec)

- Voice: `voice/narration-raw.m4a`, trimmed from 2.5 s → `public/godavari/narration.m4a`. Timings: `voice/transcript-timing.json` (Whisper).
- Districts insert: `voice/districts-insert-raw.m4a` (1.6–19.3 s) spliced in after "…భారతదేశంలో రెండవ పొడవైన నది" (main voice 44.7 s). Everything after it moves +17.7 s.
- Districts are shown as labelled pins on the river, not boundary outlines: the only 33-district boundary file found has no licence or source.
- Farmers redrawn as realistic figures (`brand-kit/src/godavari/Farmer.tsx`): women in sarees, man with head towel and dhoti.
- Temple names on screen: శ్రీ జ్ఞాన సరస్వతి అమ్మవారి ఆలయం (Basara), శ్రీ లక్ష్మీ నరసింహ స్వామి ఆలయం (Dharmapuri), శ్రీ కాళేశ్వర ముక్తీశ్వర స్వామి ఆలయం (Kaleshwaram), శ్రీ సీతారామచంద్ర స్వామి ఆలయం (Bhadrachalam). The unnamed temple island in the dusk shot was removed.

| Video time | Narration | Shot |
|---|---|---|
| 0–6 | తెల్లవారుజామున పడమటి కనుమల కొండల మీద ఒక చిన్న నీటి బిందువు కళ్లు తెరిచింది. | Painted spring at dawn, drop wakes · WESTERN GHATS |
| 6–12.6 | ఆ కొండ పేరు బ్రహ్మగిరి… త్ర్యంబకేశ్వర్… ఒక మహా నది ప్రయాణం. | Satellite pin Brahmagiri → dive into the spring |
| 12.6–19.4 | ఆ బిందువు ఒంటరిగా లేదు… వాగు నదిగా మారింది. | Many drops join, farmland river |
| 19.4–29.8 | ఆ నది పేరే మన గోదావరి, దక్షిణ గంగ… నేను ఎంత దూరం వెళ్లాలి? | Satellite river · DAKSHINA GANGA, question |
| 29.8–42.2 | 1,465 కి.మీ… దాటి బంగాళాఖాతంలో… 2వ పొడవైన నది | Basin map, counter, states, 2nd longest |
| 42.2–59.9 | (insert) districts on the Godavari | Telangana satellite map; drop flows down the river and each district lights up as it is named: Nizamabad (Kandakurthi), Nirmal, Jagtial, Mancherial, Peddapalli, Jayashankar Bhupalpally, Mulugu, Bhadradri Kothagudem · తెలంగాణకు జీవనాధారం |
| 59.9–64.6 | గంటల శబ్దం… పవిత్ర క్షేత్రాలు | Basin map, holy places |
| 64.6–75.2 | బాసర… ధర్మపురి… కాళేశ్వరం… భద్రాచలం | Satellite pin + painted temple with its name, ×4 |
| 75.2–84.3 | దారిలో కొత్త స్నేహితులు… మంజీరా, మానేరు, ప్రాణహిత | Tributaries drawn on the map |
| 84.3–92 | …మరింత బలంగా… ప్రాణహిత అతిపెద్ద ఉపనది | Painted valley; Pranahita highlighted |
| 92–98.9 | ఒక రైతు పొలం దగ్గర బిందువు ఆగింది. ఎండిన నేల… ఎదురుచూస్తోంది | Cracked dry field, farmer waiting, canal water arrives, field greens |
| 98.9–105.9 | లక్షల ఎకరాల పొలాలకు ప్రాణం, ఊళ్లకు తాగునీరు, జాలర్లకు జీవనోపాధి | Paddy transplanting, women with pots, boatman |
| 105.9–108.2 | చివరికి బిందువు సముద్రాన్ని చేరింది. | Delta into the Bay of Bengal |
| 108.2–113.5 | వెనక్కి తిరిగి చూస్తే… ఎన్నో ప్రాంతాలు… లక్షలాది జీవితాలు | Dusk aerial |
| 113.5–118.7 | ఇదే మన తెలంగాణ జీవనాడి, మన గోదావరి. | Map, end card, imagery credit |
