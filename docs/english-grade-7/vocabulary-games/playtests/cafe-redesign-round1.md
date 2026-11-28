# Café Shift redesign, pass one

The [two-pass plan](cafe-redesign-plan.md) is the acceptance reference. The hypothesis is that a visible dish and a specific customer payoff make reading an order worthwhile. A new serving decision should prompt the player to reread the request and try a tool, while the same controls let them fix a mistake without starting again.

## Delivered

- Three chapters of four customers. The first introduces a simple exact recipe and a to-go split. Lunch introduces toast and a wider pantry. The final chapter recombines these tools with more varied recipes. There is no time pressure or currency.
- English tickets, ten bilingual pantry toggles, whole-dish demonstration, free Hebrew glossary, and one specific correction at a time. A positive request permits unspecified ingredients, `only` closes the ingredient list, and `without` or `no` excludes a named ingredient. Toast is required where explicitly requested. Whole service is the default. Either half can be wrapped when requested, and opening the package restores editing. Demonstration prepares the complete order.
- The recap shows the actual served ingredients, toast or wrapped half, customer, and help use. Replay v2 saves only validated actions, retains the original v1 key with a notice, and stays outside the parent dashboard, export and reset. Bounded replay reserves a valid serve and a help route after the edit limit.
- Shared music preference, independent persisted effects, original loop and five cues. Café playback waits for interaction and is suspended during overlays, blur, hidden state and exit. Serving advances on a button press without waiting for sound or motion.

## References and art manifest

Ghost Town Games' Overcooked uses the prepare, cook and serve sequence across varied tickets. Café Shift adapts the clear separation between preparation and handoff and gives the reader unlimited time. Whitethorn's Calico adds recipe-specific cooking actions and provides a completion assist. Here, toast and packing come directly from the text, and free demonstration keeps the story available. [Overcooked developer page](https://ghosttowngames.com/game/overcooked/) · [Calico publisher page](https://whitethorngames.com/calico) · [Calico accessibility](https://whitethorngames.com/calico/accessibility)

| Asset | Source kind | Provenance and implementation |
| --- | --- | --- |
| Bread, ten ingredients, board, plate, paper and twine | code-authored | Original SVG paths in `CafeArt.tsx`. The top plane uses axes `(.866, .5)` and `(-.866, .5)` at 30° to horizontal. Darker extruded crust and cut faces sit underneath top-left highlights. Split portions use opposite clips of the same footprint with small offsets. Ingredients are spaced on the open slice and visible in the edge of the served stack. |
| Twelve customer portraits and utility icons | code-authored | Original SVG paths in `CafeArt.tsx`. Each visitor has an authored palette and a distinct cut, headwear or accessory. The existing café concept image was consulted for the palette and wood-and-teal atmosphere. Its pixels are used only in the separate concept gallery. |
| Café Shift WAV loop and cues | code-authored | Original offline synthesis, no third-party samples. [Generator and measurements](../../../../public/audio/README.md#café-shift). |

## Verification and current limits

- Unit suite passed, 105 tests across 17 files, including 7 Café Shift tests. Production build passed.
- The retained red/green logs under `output/playwright/vocabulary/cafe-shift/logs/` show the ingredient correction and replay budget tests failing before their fixes and passing afterward. An attempted browser-first UI slice was blocked before the assertion could run.
- The agent-local sandbox denied the Vite listen call on port 5186 and denied the standalone Chromium launch during Mach-port registration. The parent then ran the focused Playwright suite outside that sandbox. The real run completed 11 tests with 7 passes and 4 failures. The three walkthroughs reached the early orders and stopped at the help-dialog clipping assertion. The audio test stopped at a roughly 0.833 ms animation-time difference during pause. The full log is at `output/playwright/vocabulary/cafe-shift/logs/parent-round1-browser.log`.
- The first-pass browser screenshots are in `output/playwright/vocabulary/cafe-shift/round1/`. They include the early orders, split, resume, help and storage warnings. They do not cover a completed twelve-order shift. The parent visually reviewed `1280-split.png` and `1024-help.png`. The split looked like two small separate toasts and the help controls were visible within the open dialog. The [second-pass record](cafe-redesign-round2.md) follows up on those observations.
- One order is active at a time. The same orders replay in the same order. The first pass has no settings for changing recipe difficulty, no cosmetic serving options and no new learning metrics. Pass two and the full browser suite are pending.

## Human playtest questions for pass two

1. On the first to-go order, can the player identify which package button matches the half they want? Compare the current numbered badges against explicit left/right labels while keeping the recipe and art fixed.
2. After a wrong serve, can the player name what to change before touching the pantry? Compare the current single correction against the same correction with the relevant tray outlined only after submission.
3. Does the player choose to begin the last chapter, and which customer response do they remember? Compare the same shift with music on or off while leaving effects fixed. Check comfortable volume and the loop seam on speakers as a separate listening check.

No human playtesting or speaker listening was performed during this pass.
