# Café Shift redesign, pass two

The parent’s first-pass screenshots showed that the split looked like two little toasts and that the help buttons fit inside the modal. The [first-pass record](cafe-redesign-round1.md) includes the real browser results. The [two-pass plan](cafe-redesign-plan.md) records the hypothesis that readable food makes the preparation and serving decisions easier to understand.

## Delivered

- Open preparation uses a broad cheese sheet, overlapping slices of tomato and cucumber, and individual arrangements for all ten ingredients. The two halves share one bread footprint and one set of filling placements. The cut shows the interior crumb and filling bands. Serving adds toasted or plain top bread, and a packed half keeps its paper and twine while wrapped. Unpacking reveals the original arrangement.
- Toaster, cut, join, wrap and unwrap icons accompany the Hebrew labels. Numbered wrap controls line up with the numbered halves. Keyboard focus follows the same button when it switches between wrapping and unwrapping. The preparation readout describes toast and portion state. Selected trays have a visible check and expose their pressed state to assistive technology. Adding a filling explains that it applies to the entire sandwich. The packed feedback explains how to unlock edits.
- The layout audit checks the viewport, dialog content, ancestor clipping, target size and hit testing. For a native top-layer modal, the ancestor walk includes the dialog and stops there. The pause test checks the animation’s paused play state, settles for two animation frames, then requires identical animation times across a wait of at least 130 ms.
- The walkthrough takes native-viewport captures of the same loaded sandwich whole, toasted, split and packed at all three target sizes. The original twelve-order progression and final recap remain in the walkthrough. The real-media test now checks an active cue stopping when effects are muted, the independent music and effects controls, and player cleanup on exit. Tests use the bundled media and the browser’s playback clock.

## Asset manifest

These revisions use original SVG authored in `src/app/vocabulary/CafeArt.tsx` and retain the existing café palette. The food projection stays at 30° with highlights on the upper left. The SVG viewBox is 400 × 246 and the board scales to the desktop panel. All artwork is presentation-only.

| Asset | Pass-two revision and provenance |
| --- | --- |
| Bread, board and plate | Existing original SVG board and plate. New extrusion follows the same bread footprint on each side of a cut through the center. Bread has toasted and plain variants. |
| Ten filling illustrations | Existing original pantry icons. The food view has an original full cheese sheet and authored arrangements of overlapping slices. Serving uses the same selected filling colors for the side layers. |
| Paper and twine | Original SVG folds and twine on the bread footprint, with package thickness following the stack. |
| Preparation icons and check | Original SVG tool outlines and a text check mark paired with native button state. |
| Portraits, music and effects | First-pass assets. Original WAVs and [generator provenance](../../../../public/audio/README.md#café-shift). |

## Verification

- `npm test` passed all 107 tests across 18 files. `npm run build` and `git diff --check` passed. The unit and build logs are in `output/playwright/vocabulary/cafe-shift/logs/`.
- Test-first rendering regressions failed twice on the first-pass implementation. One lacked the preparation readout and one lacked shared filling placements. Both passed after the change. Logs are in `output/playwright/vocabulary/cafe-shift/logs/round2-red.txt` and `round2-green.txt`.
- The SVG was rendered and visually inspected offline in whole, toasted, cheese-only split, loaded split, packed and served states. The contact sheet is `output/playwright/vocabulary/cafe-shift/round2-art-review/contact.png`. This checks artwork without the page layout.
- Parent verification completed: all 11 focused Café Shift browser tests passed, including the complete twelve-order shift and summary at 1024×600, 1280×720 and 1440×900. The complete browser suite passed all 85 tests. Logs: `parent-round2-green.log` and `full-browser-final.log` in `output/playwright/vocabulary/cafe-shift/logs/`.
- The native 1024×600 packed preparation and final summary screenshots were visually inspected. Preparation deliberately stays open-faced to expose fillings; serving adds the top slice. The loaded-order screenshots deliberately include an additional tomato on a positive (not `only`) order, which is accepted by the authored rules.
- The parent caught a remaining 10px help-dialog content overflow at 1024×600 (`parent-round2-browser-final.log`); reducing the short-desktop glossary row gap from 4px to 2px fixed it without reducing text size or target size. The identical focused walkthrough then passed all 11 tests.
- Independent code review passed with no concrete security or logic errors. Its initial split-while-packed report was retracted after the existing rejection regression passed and the reviewer verified the reachable-state invariant. No production change was needed for that report; no human playtesting or speaker listening is claimed.
- Human playtesting and speaker listening are pending. Ask whether the player can name which half to pack, point to the filling they just added, and explain what opening the package enables. Compare the same loaded order with the preparation readout present or hidden while keeping the art fixed. For audio, compare the same shift with music on or off and effects fixed, and listen for comfortable cue levels and the loop seam.
