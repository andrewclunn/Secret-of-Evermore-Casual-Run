# TODO

Keep the TypeScript conversion byte-identical to Casual Run 2.6 until the mapping pass is complete. Defer gameplay changes to separate commits after investigation. See the [mapping guide](docs/mappings.md#unresolved) for addresses, evidence and external references.

## Remaining ROM mappings

- [ ] Identify the readers and value meanings of the F7 table at `$F7700F–$F7932B`. The later 2,174 populated offsets match dialogue IDs. [Source](baserom/expansion/stride-F7.ts)
- [ ] Trace entry into the window comparison at `$F76938`, including its partial fourth case, and the fragments and 43 words after `$F7EA51`. [Checks](baserom/dialogue/window-checks.ts) · [Fragments](baserom/dialogue/window-fragments.ts)
- [ ] Establish whether the raster routines at `$F7EC00` and `$F7EF00` are called and how their outputs are consumed. [Source](baserom/graphics/raster.ts)
- [ ] Map the three words of Pyramid, Market and White Castle records to their actual graphics/collision consumers. [Sources](baserom/maps/data/)
- [ ] Identify callers of the two timeline initialization scripts and finish naming their flags and variables. [Source](baserom/events/timeline.ts)
- [ ] Decode the five-byte menu prompt entries, glyph IDs and button tiles by tracing the draw routine after `$CD88BD`. [Source](baserom/menu/prompts.ts)
- [ ] Confirm the runtime effects of the disabled calls to `$8CB05F`, `$8C81FD` and `$8C82DC`. [Source](baserom/engine/native-calls.ts)
- [ ] Identify the loaders for the edits at `$C105E9`, `$C1062B` and `$C183DA`, and the palette destination (if confirmed) of the change at `$DCD56F`. [Source](baserom/engine/unresolved.ts)
- [ ] Resolve remaining event and actor mappings, especially the six script-pointer exceptions at `$F00790`, the `$32F0` controller override, native NPC IDs, shop item IDs and the two separate armor words. [Events and actor selection](docs/mappings.md#events) · [Equipment](docs/mappings.md#equipment-and-combat)

## Deferred gameplay fixes and verification

These include confirmed bugs, suspected issues and verification tasks. Reproduce any unconfirmed behavior in an emulator before deciding whether a fix is needed.

- [ ] **Dog repeatedly sniffs collected hidden items ([#7](https://github.com/andrewclunn/Secret-of-Evermore-Casual-Run/issues/7), fix verified manually, pending integration).** In 2.6 the successful pickup branch at `$F98042` skips only two bytes, then runs the source-object state update (`$5C`), which vanilla skips on success (`$D2A46B`: `$04 $07 $00`). Three blinded builds disabling doubled hidden pickups, sniff XP, or both all retained the bug. Test D changed `$F98043` from `$02` to `$07` (plus checksum), restoring vanilla control flow while retaining both enhancements; Drew confirmed it fixed the observed behavior. Integrate as `skip(7)` in [pickups.ts](baserom/events/pickups.ts) in a separate gameplay-fix commit. Keep `$BD` and bonus cleanup on both paths. Add a regression check for successful pickup, failed pickup (inventory cap), no rediscovery before legitimate respawn, ingredient quantity and Dog XP; test additional eras. The conversion baseline remains unchanged until integration.
- [ ] **Skelesnail name.** Enemy record `$62` points to `$C46F77`, the final two letters of Mad Monk. The Skelesnail name starts at `$C46F7A`. Verify its on-screen name and correct the pointer if confirmed. [Characters](baserom/combat/characters.ts)
- [ ] **Trade-good cap.** A full stack of 99 skips the increment but still sets success flag `$0490`. Check reward messages, pickup consumption and quantity changes at the cap. [Pickups](baserom/events/pickups.ts)
- [ ] **Shared alchemy XP.** Check whether the family scan awards unintended additional experience to the original formula, including level-up boundaries and level 9. [Alchemy](baserom/progression/alchemy.ts)
- [ ] **New Game Plus timeline flags.** Verify the differing `$046B` and `$048C` assignments across reset paths, including return to the ordinary timeline and scene variants. [Timeline](baserom/events/timeline.ts) · [NG+](baserom/events/new-game-plus.ts)
- [ ] **Fourth dialogue window comparison.** Determine whether its incomplete comparison is reachable and causes incorrect window handling before completing or removing anything. [Checks](baserom/dialogue/window-checks.ts)
- [ ] **Player 3 spell/status immunity.** Verify intended immunity and actor targeting without affecting the Boy or Dog. [Reflection](baserom/reflection/)
- [ ] **Player 3 weapon XP.** Verify charged attacks and projectiles award XP correctly, without missing or duplicate awards. [Weapon experience](baserom/progression/weapon-experience.ts) · [Weapon actions](baserom/combat/weapon-actions.ts)
- [ ] **Player 3 palette conflicts.** Test reflection formation, dismissal, palette restoration and Dog form changes together. [Portraits and palettes](baserom/graphics/portraits-and-palettes.ts) · [Actors](baserom/reflection/actors.ts)
- [ ] **Player 3 cutscene interactions.** Test reflection behavior and controller ownership through cutscenes, map transitions and menu prompts. [Actor selection](baserom/controls/actor-selection.ts) · [Menu input](baserom/controls/menu-input.ts)

## Already resolved in 2.6

Keep these as regression checks, not open gameplay fixes: Pyramid staircase character switching, pressure-panel door persistence and NG+ reset, the reverse water jump, the Blimp ingredient-shop theme and the NG+ arena-announcer theme.

## Verification

- [ ] Continue running `npm run verify`, `npm test` (with `SOE_ROM` for ROM-backed checks) and `npm run type-check` during conversion.
- [ ] Complete emulator QA before changing the verified 2.6 gameplay baseline.
