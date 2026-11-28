# Lost & Found v0.5

## Plan before implementation

Returning an object should feel like helping someone at the station. A short handoff, a changed expression and a quiet bundled cue may give the player a reason to meet the next person. Keep six authored visitors, two English sentences, four objects, free Hebrew glosses, and immediate manual continue. One visual distractor from visitor two onward will share the target color and feature, so the English noun changes which action succeeds. The activity measures receptive recognition in these cases, with assistance tracked separately.

| Requirement | Implementation | Evidence to collect |
|---|---|---|
| One-click delivery | LostFound, LostFoundArt, CSS | Midmotion snapshot, frozen transform, resume, early next and reduced motion |
| Noun contrast | Content, ObjectArt | Content invariants and six visitor screenshots |
| Specific correction | Typing rules, clue buttons and SVG detail | Noun, color and detail cases; correction screenshot |
| Quiet tools | VocabularyFrame, counter CSS | Keyboard, help, resume and clipping at three desktop sizes |
| Distinct people and summary | Authored replies, portraits and counter summary | Six cases, summary and manual replay |

Keep v1 and v2 saves alongside v3. Preserve sequential stale-tab protection and cover denied storage and media. Adapt proportional event feedback from [game feel](https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md), modal focus and safe content areas from [game UI](https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-ui-ux/SKILL.md), separate local music and effects from [audio design](https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/audio-design/SKILL.md), and native-scale silhouette review from [asset guidance](https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/create-game-assets/SKILL.md).

## Human playtest questions

What did clicking the object do? Which English word helped you choose between the two green objects with a round pocket? After a wrong choice, can you point to the difference? When would you use a translation again? Whom do you remember helping, and whom would you like to meet again? Is the cue comfortable while reading with music on? Compare the same correct case with moving versus static handoff, keeping the reply and audio constant.

## Delivered behavior

- A correct first click starts an eased SVG handoff from the card to the portrait. The visitor changes expression immediately and gives a short English reply with Hebrew meaning. The item settles beside the visitor. Continue stays available throughout. Pause, help, blur and hidden tabs freeze the flight. Resize, motion-preference changes and leaving the case settle or remove it. Reload restores the saved result in its settled pose.
- Cases two through six use a jacket with a round pocket, a walking cane with a curved handle, a bag with a star, a mug with a side handle and a bag with a buckle. Their color and visible feature match the requested object. The other two distractors isolate color and detail. The intro scarf has same-kind variants, including one that differs in both color and pattern.
- The reducer-derived first answer determines the correction. It names the choice and the requested words in English and Hebrew, underlines the corresponding original prompt words and emphasizes the relevant SVG feature, painted body or silhouette. Even after answering, every prompt word can open a gloss. First translation before answering is tracked separately.
- The five header utilities use labelled icons, 42px targets, visible keyboard focus and slashes for muted audio. Resume restores focus to the first clue or the summary. The six-person recap names and illustrates each returned object and marks guided returns; first-answer and optional-translation counts follow the people.
- The v3 event log retains v1 and v2 keys separately. Before recording a translation, answer, advance or replay, the tab rechecks the validated log and discards sequential actions from a stale view. Storage reads and writes are separate operations and simultaneous writers can race. Denied storage allows in-memory play. The separate counter store is outside parent reporting, JSON/CSV export and parent reset; the other vocabulary games retain v1 defaults.
- The original local SVG palette and outlines carry through the new silhouettes, expressive portrait paths and utility icons, all authored in `LostFoundArt.tsx`. The existing local soundtrack and two offline-generated cues remain unchanged, with no second soundtrack while the counter is open. Chromium checks measured playback time advancing and suspension through overlays, blur, hide and exit. Listening comfort and child enjoyment require human playtesting.

## Walkthrough and refinement

The seven-test v0.4 baseline captured all six visitors and the correction at three sizes. Its correction underlined neither the words in the request nor the illustrated stripes, and the utility buttons took up much of the header. The first v0.5 pass exposed a 7px document overflow on the 1024×600 summary and made the white stripe clue look yellow in correction. The refinement reduced unnecessary space in the recap, highlighted stripe edges while preserving white fill, dimmed the shelf copy during flight, and added a dark ferrule to clarify the cane. The refined walkthrough captured all six choices at native scale and exercised the dialogue, correction and resume states at 1024×600, 1280×720 and 1440×900. Blur and browser visibility were exercised using dispatched desktop browser events. These were automated walkthroughs with screenshot inspection.

Artifacts live under `output/playwright/vocabulary/lost-found/`:

- `v05-before/` and `v05-first/` capture the baseline and first v0.5 implementation.
- `v05-final/1024-delivery-midmotion.png` and `1024-delivery-paused.png` show the active and paused handoff.
- `v05-final/1024-noun-correction.png`, `1024-color-correction.png` and `1024-detail-correction.png` show the three mismatch types.
- Each width in `v05-final/` has `counter` (scarf), `bag`, `umbrella`, `hat`, `bottle` and `boot` screenshots, plus `summary`, `help`, `resume`, `translation` and `correction`.
- `v05-logs/` contains the failing feature assertions for noun contrast, mismatch, delivery and utilities, alongside green and suite logs. The browser suite captures console errors on the three main walkthroughs.

## Verification record

An independent read-only code review returned `passed: true`, with no security concerns, logic errors or suggestions. Its scope included event replay, stale-tab guards, audio/motion lifecycle, overlays and focus, and isolation from the other activities. This is code review, not a human enjoyment or learning-effect evaluation.

Final delivery verification reran `npm test`, `npm run build`, `npm run test:e2e -- --workers=2` on port 5186, and `git diff --check`: 100 unit tests across 17 files and all 77 browser tests passed, production build succeeded, and the diff check was clean. The earlier `unit.log`, `build.log`, `browser.log` and `diff-check.log` in `v05-logs/` retain iteration results. The refined focused browser run recorded 13 tests, including actual computed-transform checks and local audio playback. An additional assertion comparing resumed audio time initially referenced a Node variable inside the page. The corrected check passes the previous time into the browser explicitly.

A full round with storage writes denied also exposed a 10px overflow when the save warning and people recap shared the shortest viewport. The recap uses one row in that combined state, with the same portraits, items and text. See `1024-summary-storage-denied.png` and the denied-layout test logs.
