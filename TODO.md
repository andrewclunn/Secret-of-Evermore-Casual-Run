# TODO

The TypeScript conversion reproduced Casual Run 2.6 before the first intentional gameplay fix. Keep development builds reproducible; make gameplay changes in separate commits after investigation. See the [mapping guide](docs/mappings.md#unresolved) for addresses, evidence and external references.

## Remaining ROM mappings

- [ ] Identify the readers and value meanings of the F7 table at `$F7700F–$F7932B`. The later 2,174 populated offsets match dialogue IDs. [Source](baserom/expansion/stride-F7.ts)
- [ ] Trace entry into the window comparison at `$F76938`, including its partial fourth case, and locate the reader of the fragments after `$F7EA51`. All 43 words are dialogue IDs with F7 table value 2; meaning of the value/consumer still unknown. [Checks](baserom/dialogue/window-checks.ts) · [Fragments](baserom/dialogue/window-fragments.ts)
- [ ] Establish whether the raster routines at `$F7EC00` and `$F7EF00` execute and how outputs are consumed. Static long-call scan found only `$F7EF0F → $F7EC00`; the live hook to `$F7EF40` is separate. [Source](baserom/graphics/raster.ts)
- [x] Map the three words of Pyramid, Market and White Castle records to BG1, BG2 and collision consumers; name the PPU header bytes and decode both graphics layers in the map inspector. [Mapping](docs/mappings.md#record-words)
- [x] Map the six scroll dispatch cases, camera bit 14, collision level/actor/motion/trigger flags and the native 22-byte foot geometry profiles. Add the static shape probe to the inspector and verify the evaluator. [Header](docs/mappings.md#scroll-and-parallax-modes) · [Collision](docs/mappings.md#native-foot-profile-geometry)
- [ ] Investigate header +11–12 (zero in all 127 native maps, skipped by loader), other camera flag bits, collision bit 7 and full sprite depth effects; compare shape probes with emulator movement and dynamic stamps. [Header](docs/mappings.md#map-display-header) · [Collision](docs/mappings.md#collision-flags-and-actor-context)
- [ ] Trace the alternate timeline initializer at `$FC801E` and finish naming its unknown flags/variables. The other body has a confirmed call at `$DA879A → $FD8000`; upstream native flag names are now mapped. [Source](baserom/events/timeline.ts)
- [x] Decode the five-byte menu prompt entries and name the SELECT, EXIT and CANCEL glyphs and A/B/Y icons. Traced native renderer and resource directory lookups; converted the code without changing ROM bytes. [Source](baserom/menu/prompts.ts) · [Mapping](docs/mappings.md#menu-prompt-sprites)
- [x] Map the disabled native calls to the BG3 window-frame writer and APU effect commands; identify the affected command IDs and original callers. [Mapping](docs/mappings.md#disabled-native-calls)
- [ ] Verify the visible window-frame and audible effects of the disabled calls, and the effect of the SPC700 envelope bypass in an emulator. [Source](baserom/engine/native-calls.ts) · [Audio](baserom/engine/audio.ts)
- [x] Identify the remaining Bank C1 and DC edits: two native compressed amulet offers, the SPC700 envelope branch, and map palette family `$92` color 6 (eight initial map consumers). [Offers](docs/mappings.md#native-compressed-price-copies) · [Audio](docs/mappings.md#spc700-envelope-bypass) · [Palette](docs/mappings.md#map-palette-families)
- [x] Map the six script-pointer exceptions at `$F00790`, the `$32F0` ring shortcut override, native NPC spawn IDs, shop item IDs and the two armor words. [Actor selection](docs/mappings.md#event-actor-selection) · [NPCs](docs/mappings.md#native-npc-spawn-ids) · [Shops](docs/mappings.md#native-shop-item-ids) · [Armor](docs/mappings.md#armor-record-words)

## Deferred gameplay fixes and verification

These include confirmed bugs, suspected issues and verification tasks. Reproduce any unconfirmed behavior in an emulator before deciding whether a fix is needed.

- [ ] **Trade-good cap.** A full stack of 99 skips the increment but still sets success flag `$0490`. Check reward messages, pickup consumption and quantity changes at the cap. [Pickups](baserom/events/pickups.ts)
- [ ] **Shared alchemy XP.** Check whether the family scan awards unintended additional experience to the original formula, including level-up boundaries and level 9. [Alchemy](baserom/progression/alchemy.ts)
- [ ] **New Game Plus timeline flags.** Verify the differing `$046B` and `$048C` assignments across reset paths, including return to the ordinary timeline and scene variants. [Timeline](baserom/events/timeline.ts) · [NG+](baserom/events/new-game-plus.ts)
- [ ] **Fourth dialogue window comparison.** Determine whether its incomplete comparison is reachable and causes incorrect window handling before completing or removing anything. [Checks](baserom/dialogue/window-checks.ts)
- [ ] **Player 3 spell/status immunity.** Verify intended immunity and actor targeting without affecting the Boy or Dog. [Reflection](baserom/reflection/)
- [ ] **Player 3 weapon XP.** Verify charged attacks and projectiles award XP correctly, without missing or duplicate awards. [Weapon experience](baserom/progression/weapon-experience.ts) · [Weapon actions](baserom/combat/weapon-actions.ts)
- [ ] **Player 3 palette conflicts.** Test reflection formation, dismissal, palette restoration and Dog form changes together. [Portraits and palettes](baserom/graphics/portraits-and-palettes.ts) · [Actors](baserom/reflection/actors.ts)
- [ ] **Ring shortcut input.** With swapped roles, verify the pad 1 read override at `$32F0` and the unchanged consume routing; check the six leader exceptions in shuttle and fire-pit travel, including the runtime cursor bank. [Menu input](baserom/controls/menu-input.ts) · [Actor selection](baserom/controls/actor-selection.ts)
- [ ] **Player 3 cutscene interactions.** Test reflection behavior and controller ownership through cutscenes, map transitions and menu prompts. [Actor selection](baserom/controls/actor-selection.ts) · [Menu input](baserom/controls/menu-input.ts)

## Resolved in development

- [x] **Skelesnail name.** Drew confirmed that spell targeting displayed “nk.” Removed the incorrect name pointer override from record `$62`, restoring the native `$C46F7A` pointer; regression test verifies the clean-ROM name and unchanged rewards. Emulator retest of the corrected build remains pending. [Characters](baserom/combat/characters.ts)

- [x] **Dog repeatedly sniffs collected hidden items ([#7](https://github.com/andrewclunn/Secret-of-Evermore-Casual-Run/issues/7)).** Test builds disabling doubled pickups, sniff XP or both all reproduced the bug. Drew manually verified Test D, restoring the native success skip from two to seven bytes at `$F98043`. Integrated as `skip(7)` in [pickups.ts](baserom/events/pickups.ts); the regression test checks the branch paths and both bonuses are retained.
- [ ] Additional pickup regression QA: inventory cap (failed pickup), no rediscovery before legitimate respawn, correct quantity and Dog XP, and other eras.

## Already resolved in 2.6

Keep these as regression checks, not open gameplay fixes: Pyramid staircase character switching, pressure-panel door persistence and NG+ reset, the reverse water jump, the Blimp ingredient-shop theme and the NG+ arena-announcer theme.

## Verification

- [ ] Continue running `npm run verify`, `npm test` (with `SOE_ROM` for ROM-backed checks) and `npm run type-check` during development.
- [ ] Complete emulator QA before promoting the development baseline to a new release.
