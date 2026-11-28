# Cafe Shift redesign — acceptance and two-pass plan

## User requirement
Expand the basic sandwich prototype into a real mini-game: more ingredients, isometric sandwich graphics, more than three repeating customers, intuitive UI, fitting music and effects, and two separate improvement passes. Preserve English comprehension as the purpose of making food. No speed penalty for reading.

## Working design
- Twelve distinct authored customer orders, grouped into three four-order waves with increasingly varied recipes and serving conditions. Ten illustrated pantry ingredients: cheese, tomato, lettuce, cucumber, egg, mushroom, onion, olives, avocado, pepper. Bread is provided automatically.
- Exact recipes have explicit `only` wording. Missing and surplus ingredients get a specific correction without clearing valid work. Toasting and half-now/half-later create distinct preparation decisions. No extra confirmation before serving; no waste clicks or mandatory dragging.
- A readable ticket with English request and optional Hebrew word help; persistent ingredient trays with pressed states; large central isometric preparation board; tools and serving placed predictably. Service recap remembers customers, dishes and assistance rather than claiming learning mastery.
- Original code-authored SVG art: orthographic three-quarter isometric food plane, consistent 30-degree diagonal edges, visible shaded bread thickness, separate recognizable topping layers, pale ceramic plate and warm wooden counter. Ink outline, warm cream/teal palette matching station, clear silhouettes and readable split portions. Inspect real native-size game before accepting.
- Original offline-generated relaxed cafe arrangement and short add/remove, cut/pack, serve and gentle correction cues. Separate music and effects preferences, user-gesture playback, no second global track, stop on pause/help/blur/hidden/exit, no remote audio or runtime synthesis dependency.
- New validated cafe save version retains v1 separately. Invalid saves and denied storage do not block play. Other games and currency remain isolated.

## Pass 1
Use test-first vertical slices. Implement complete interaction, content, art and audio; run unit/type/build and focused real-browser checks. Capture a complete shift and key correction/help/pause/resume/summary states at 1024x600, 1280x720 and 1440x900 in `output/playwright/vocabulary/cafe-shift/round1/`. Record observed issues, not invented child feedback.

## Pass 2
Parent inspects actual screenshots and controls, identifies concrete gameplay/readability/sound/lifecycle issues, writes reproductions before fixes, refines and reruns the complete shift and size sweep in `round2/`. Run full regression suite and independent code review before committing. Human enjoyment and comfortable real-speaker listening remain unverified until a human plays.

### Pass two implementation notes

The first split screenshot shows two small cheese marks on separate-looking slices. The second pass will use one ingredient layout for the two complementary halves, build the thickness from that layout, and keep the cut visible through preparation and serving. Stable numbered packing controls and a short preparation readout will connect the board to the actions. The hypothesis is that a player who can see one sandwich become two portions can plan and correct the order by looking at the board, with less need to open help.

Write rendering checks and extend the browser walkthrough before production changes. Use the real first-pass browser failures to reproduce the top-layer clipping and pause-settling issues. Record browser verification separately from local checks.
