# TODO

The TypeScript conversion reproduced Casual Run 2.6 before the first intentional gameplay fix. Keep development builds reproducible; make gameplay changes in separate commits after investigation. See the [mapping guide](docs/mappings.md#unresolved) for addresses, evidence and external references.

## Remaining ROM mappings

- [x] Recover the original F7 class-table reader, four presentation classes, comparison and retirement history; identify the native window record and live close path. [Mapping](docs/mappings.md#retired-dialogue-dispatcher)
- [x] Identify `$F7EA52–$F7EAA9` as the byte-exact tail of the superseded v1.22 marker bridge. [Mapping](docs/mappings.md#retired-dialogue-dispatcher)
- [ ] Identify the original entry for `$F7E9E6–$F7E9FF` and producer/reader of the separate 43-word list at `$F7EAAA`; all 43 had historical upper-left class 2. [Fragments](baserom/dialogue/window-fragments.ts)
- [x] **Withdrawn DSP-1 experiment (v1.29).** Documented the historical raster/yaw/wrapper payloads, verified restored native cartridge type, raster, yaw and visibility reads. Mapped the surviving clean minimap graphics relocation and default-on setup. Do not reactivate during conversion. [Mapping and historical QA](docs/mappings.md#withdrawn-dsp-1-flight-experiment)
- [x] Map the three words of Pyramid, Market and White Castle records to BG1, BG2 and collision consumers; name the PPU header bytes and decode both graphics layers in the map inspector. [Mapping](docs/mappings.md#record-words)
- [x] Map the six scroll dispatch cases, camera bit 14, collision level/actor/motion/trigger flags and the native 22-byte foot geometry profiles. Add the static shape probe to the inspector and verify the evaluator. [Header](docs/mappings.md#scroll-and-parallax-modes) · [Collision](docs/mappings.md#native-foot-profile-geometry)
- [x] Map camera target/secondary actor, dead-zone margins, bounds, speed and bit-14 clear paths; map ordinary sprite visibility, mask selection, sort keys, elevation and OAM attribute arithmetic. Add per-level mask reporting and ROM-backed selector tests. [Camera](docs/mappings.md#camera-target-and-flag-lifecycle) · [Sprite depth](docs/mappings.md#sprite-depth-visibility-and-draw-order)
- [ ] Investigate header +11–12 (zero in all 127 native maps, skipped by loader), other camera flag bits, potential bit-14 setters and collision bit 7 (present in all three edited map record sets; ignored by tested shape/depth selectors). [Header](docs/mappings.md#map-display-header) · [Collision](docs/mappings.md#collision-flags-and-actor-context)
- [x] Map the timeline's ten additional event flags, Windwalker presentation and Tinker stage bytes, five landing-site IDs, and Omnitopia control-code/scene flag words. The active call follows Mungola completion. [Mapping](docs/mappings.md#timeline-ram-fields-and-landing-sites)
- [x] Map the four native SRAM slots, checksum, actor copies, six DMA regions, actual map ID and persistence boundary; add read-only inspector and ROM-backed tests. [Mapping](docs/mappings.md#native-sram-save-slots)
- [x] Map saved equipment, attack skill, learned/equipped alchemy, ingredient counts and usage, consumables, armor, ammunition, market timing and 13 word-sized trade-good counters; verify native prize branches and expand the read-only inspector. [Mapping](docs/mappings.md#saved-inventory-and-progression)
- [ ] Identify remaining actor/stat/scene fields and other unmapped save bytes. [Mapping](docs/mappings.md#slot-payload-to-wram)
- [x] Map the four remaining timeline flags: scene follow-up, save restore (native SRAM loader), outro active and Lab alternate cinematic path. [Mapping](docs/mappings.md#cutscene-and-save-restore-flags)
- [ ] Investigate possible indirect entries to the older alternate timeline initializer at `$FC801E`; the prior entry-hook approach was superseded. Map the remaining consumers of scene follow-up `$04A5` and Lab alternate cinematic path `$04CF`. [Mapping](docs/mappings.md#timeline-initialization)
- [x] Decode the five-byte menu prompt entries and name the SELECT, EXIT and CANCEL glyphs and A/B/Y icons. Traced native renderer and resource directory lookups; converted the code without changing ROM bytes. [Source](baserom/menu/prompts.ts) · [Mapping](docs/mappings.md#menu-prompt-sprites)
- [x] Map the disabled native calls to the BG3 window-frame writer and APU effect commands; identify the affected command IDs and original callers. [Mapping](docs/mappings.md#disabled-native-calls)
- [x] Identify the remaining Bank C1 and DC edits: two native compressed amulet offers, the SPC700 envelope branch, and map palette family `$92` color 6 (eight initial map consumers). [Offers](docs/mappings.md#native-compressed-price-copies) · [Audio](docs/mappings.md#spc700-envelope-bypass) · [Palette](docs/mappings.md#map-palette-families)
- [x] Map the six script-pointer exceptions at `$F00790`, the `$32F0` ring shortcut override, native NPC spawn IDs, shop item IDs and the two armor words. [Actor selection](docs/mappings.md#event-actor-selection) · [NPCs](docs/mappings.md#native-npc-spawn-ids) · [Shops](docs/mappings.md#native-shop-item-ids) · [Armor](docs/mappings.md#armor-record-words)

## Planned for 2.8

- [ ] **Endgame Colosseum equipment challenges.** Unlock the new optional Colosseum challenge series only after the Boy and Dog receive the Diamond Eyes from Tiny. Keep required story encounters and progression (including the original Vigor fight) accessible as before.
  - Four endgame-balanced fights, each awarding one of the Boy's ultimate equipment pieces: Virtual Vest, Brainstorm, Virtual Glove and Atom Smasher (axe).
  - Relocate the rewards rather than duplicate them: remove the existing Omnitopia availability of the three armor pieces and the existing second-spawn chest award for Atom Smasher. Audit equivalent acquisition paths so the arena is the intended source.
  - Use the durable Tiny completion flag (WRAM `$22E3 & $20`, script flag `$045D`), not current possession of the quest items. In the native reward script `$D5A329`, `$D5A3E3` grants the Diamond Eyes and `$D5A411` sets Tiny defeated; confirm NG+ reset semantics when implementing.
  - Fight roster, order, repeatability and New Game Plus reward persistence remain design decisions.
  - References: [equipment](baserom/combat/equipment.ts), [shop prices](baserom/events/prices.ts), [event/progression mappings](docs/mappings.md).

## Known reported gameplay bugs

None currently outstanding following the 2.7 fixes. GitHub issue #7 is closed. Conversion-era observations and optional regression checks are kept in [verification notes](docs/verification-notes.md), not as deferred bugs or release blockers.

## Resolved in 2.7

- [x] **Skelesnail name.** Drew confirmed that spell targeting displayed “nk.” Removed the incorrect name pointer override from record `$62`, restoring the native `$C46F7A` pointer; regression test verifies the clean-ROM name and unchanged rewards. [Characters](baserom/combat/characters.ts)

- [x] **Dog repeatedly sniffs collected hidden items ([#7](https://github.com/andrewclunn/Secret-of-Evermore-Casual-Run/issues/7)).** Test builds disabling doubled pickups, sniff XP or both all reproduced the bug. Drew manually verified Test D, restoring the native success skip from two to seven bytes at `$F98043`. Integrated as `skip(7)` in [pickups.ts](baserom/events/pickups.ts); the regression test checks the branch paths and both bonuses are retained.

## Already resolved in 2.6

Keep these as regression checks, not open gameplay fixes: Pyramid staircase character switching, pressure-panel door persistence and NG+ reset, the reverse water jump, the Blimp ingredient-shop theme and the NG+ arena-announcer theme.
