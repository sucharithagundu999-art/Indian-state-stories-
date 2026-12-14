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
