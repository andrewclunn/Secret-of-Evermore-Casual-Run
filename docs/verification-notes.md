# Reference: optional investigation and regression notes

These observations were recorded during the TypeScript conversion. They are **not reported gameplay bugs, required release validation tasks, or approved gameplay changes**. Retain them as reference if a related problem is reported or a subsystem is intentionally revisited.

## Static observations and optional subsystem investigation

- **Trade-good cap (unconfirmed static observation).** A full stack of 99 skips the increment but still sets success flag `$0490`. Check reward messages, pickup consumption and quantity changes at the cap. [Pickups](../baserom/events/pickups.ts)
- **Shared alchemy XP (unconfirmed static observation).** Check whether the family scan awards unintended additional experience to the original formula, including level-up boundaries and level 9. [Alchemy](../baserom/progression/alchemy.ts)
- **New Game Plus timeline flags (preserved behavior).** If investigating, compare the differing `$046B` and `$048C` assignments across reset paths, including return to the ordinary timeline and scene variants. [Timeline](../baserom/events/timeline.ts) · [NG+](../baserom/events/new-game-plus.ts)
- **Retired dialogue code / fourth comparison.** Former display dispatcher was explicitly retired and native hooks restored; no direct external entry found. The missing comparison return is therefore not a confirmed gameplay bug. Verify with execution/read watchpoints before reclaiming bytes; also check the live close hook when pending native notifications coexist. [Mapping](mappings.md#retired-dialogue-dispatcher)
- **Player 3 spell/status immunity.** Verify intended immunity and actor targeting without affecting the Boy or Dog. [Reflection](../baserom/reflection/)
- **Player 3 weapon XP.** Verify charged attacks and projectiles award XP correctly, without missing or duplicate awards. [Weapon experience](../baserom/progression/weapon-experience.ts) · [Weapon actions](../baserom/combat/weapon-actions.ts)
- **Player 3 palette conflicts.** Test reflection formation, dismissal, palette restoration and Dog form changes together. [Portraits and palettes](../baserom/graphics/portraits-and-palettes.ts) · [Actors](../baserom/reflection/actors.ts)
- **Ring shortcut input.** With swapped roles, verify the pad 1 read override at `$32F0` and the unchanged consume routing; check the six leader exceptions in shuttle and fire-pit travel, including the runtime cursor bank. [Menu input](../baserom/controls/menu-input.ts) · [Actor selection](../baserom/controls/actor-selection.ts)
- **Player 3 cutscene interactions.** Test reflection behavior and controller ownership through cutscenes, map transitions and menu prompts. [Actor selection](../baserom/controls/actor-selection.ts) · [Menu input](../baserom/controls/menu-input.ts)

## Optional mapping-related runtime checks

- Compare static collision and sprite-depth predictions with movement, dynamic stamps and rendering.
- Inspect absolute bank-$30 actor operands in an emulator and use real SRAM samples to exercise the inspector.
- Observe visible window-frame and audible effects of disabled calls and SPC700 envelope bypass. [Native calls](../baserom/engine/native-calls.ts) · [Audio](../baserom/engine/audio.ts)

## Historical regression context

- Skelesnail: the 2.7 pointer correction restores the native name; ROM-backed testing verifies it. No subsequent problem has been reported.
- Hidden pickups: issue #7 was manually confirmed fixed in Test D. Inventory caps, legitimate respawn, pickup amounts, Dog experience and other eras are possible regression-test cases, not reports of outstanding defects.
- 2.6 fixes: Pyramid staircase control, door persistence/NG+ reset, reverse water jump, and Blimp shop/NG+ announcer themes.
- Normal development commands: `npm run verify`, `npm test` (with `SOE_ROM` for ROM-backed tests), and `npm run type-check`.
