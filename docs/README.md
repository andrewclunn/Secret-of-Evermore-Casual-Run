# Building and editing Casual Run

Start in [baserom/index.ts](../baserom/index.ts). It lists every active module. Each module supplies writes to the linker. The build reads a clean cartridge image, copies it into a zero-filled 4 MiB buffer, applies the writes in address order and updates the HiROM checksum. The IPS and legacy ASM are never build inputs.

This follows the feature folders and TypeScript workflow of [Gaia and Time](https://github.com/Azarem/gaia-iog-baserom/tree/drew/gaia-and-time). Evermore has its own event VM, text format and memory map. The project uses a small Evermore-specific linker and instruction encoder. There is no Gaia Core dependency or full-game extraction step.

## Build and verify the current release

Use Node.js 24 or newer. Save your unheadered USA dump as `base.sfc` in the repository root, or append `-- "path/to/clean.sfc"` to either npm build command.

```sh
npm run rebuild
npm run verify
```

| Image | Bytes | SHA-256 |
| --- | ---: | --- |
| Clean USA | 3,145,728 | `17c864a76d498feb6479eee8e7d6807b951c66225033228622bb66754baab1db` |
| Published 2.6 (historical) | 4,194,304 | `4efb07eb3fd2a4d11bd31a6b05367d5bbdd65ddf145a14603c9752687569c447` |
| Approved issue #7 Test D | 4,194,304 | `6ed74b0ce7c78eae1f81679d4963f0a4f7d3709a887dfc72a56a6f125c892abf` |
| Published 2.7 (Test D + Skelesnail fix) | 4,194,304 | `ecff834ac29ccae7b1353a1131db8bf60c35a4ed8ab5a65e85d8478f41954433` |

`npm run build` is an alias for `rebuild`. Each rebuild replaces the local `.sfc`, `.ips` and `.tsv` under `artifacts/Secret_of_Evermore_Casual_Run_v2.7` with the corresponding extension. The TSV lists CPU address, file offset, decimal length and module. Keep ROMs and external audio assets local. Distribute only the patch.

`verify` compares the rebuilt ROM and generated IPS SHA-256 hashes with the 2.7 release baseline (approved Test D plus the verified native Skelesnail pointer). It should fail after any subsequent intentional gameplay change. The [published 2.7 IPS](../Secret_of_Evermore_Casual_Run_v2.7.ips) has SHA-256 `3d5d40b48f361f9860be4911357085dae95bed1c2bea164cba239a5184209735`. The published 2.6 IPS and legacy ASM remain unchanged; check out commit `34f3c5a` to reproduce the byte-identical 2.6 TypeScript build. Use `npm test` for ROM-free checks. Install development tools with `npm ci` before running `npm run type-check`. For an independent historical build use `python Build/build.py base.sfc Secret_of_Evermore_Casual_Run_reference.sfc`.

## Find the source

See the [ROM mapping guide](mappings.md) for address calculations, upstream decoder links and unresolved ranges.

| Task | Start here |
| --- | --- |
| Edit New Game Plus | [Reset paths and preserved flags](mappings.md#new-game-plus) |
| Find a former D2–DB bank edit | [Native event guide](mappings.md#native-event-edits), [scene conditions](../baserom/events/native-scenes.ts) and [mansion exterior](../baserom/events/mansion-exterior.ts) |
| Change prices or inventory comparisons | [Shop and market prices](../baserom/events/prices.ts) and [loot and hut limits](../baserom/events/inventory-limits.ts) |
| Change the bead deal or save dialogue | [Shops and save points](mappings.md#shops-and-save-points) |
| Trace native save slots, inventory, progression and persistent event flags | [SRAM layout](mappings.md#native-sram-save-slots), [saved inventory](mappings.md#saved-inventory-and-progression), [TypeScript mapping](../src/sram.ts) and read-only `npm run save:inspect -- game.srm` |
| Change shared formula growth | [Alchemy family table](mappings.md#alchemy-families) |
| Edit 16×16 graphics | [Tile IDs and pixel format](mappings.md#tiles) |
| Edit level thresholds | [Boy, Dog and alchemy progression](../baserom/progression/experience.ts) |
| Inspect or edit a map cell | [Grid lookup and editing example](mappings.md#grids) |
| Change regional drops | [Loot table](../baserom/combat/loot.ts), [drop chance](../baserom/combat/remains.ts), [pickup scripts](../baserom/events/pickups.ts) and [worked example](mappings.md#enemy-loot) |
| Change equipment and charms | [Power and armor](../baserom/combat/equipment.ts), [bonuses and timers](../baserom/combat/bonuses.ts), [record mappings](mappings.md#equipment-and-combat) |
| Trace weapon progression | [Experience](../baserom/progression/weapon-experience.ts), [charge](../baserom/controls/stamina.ts), [damage and ammo](../baserom/combat/weapon-actions.ts) |
| Change healing | [Healing amount and split](../baserom/combat/healing.ts) |
| Change character stats | [Characters](../baserom/combat/characters.ts) and [stat curves](../baserom/progression/stats.ts) |
| Edit text boxes | [Window call sites](../baserom/dialogue/sites.ts), [window presets and styles](../baserom/dialogue/windows.ts) |
| Trace controller ownership | [Polling and assignment](../baserom/controls/multiplayer.ts), [menu input](../baserom/controls/menu-input.ts), [event actors](../baserom/controls/actor-selection.ts) and [RAM mappings](mappings.md#multiplayer-input) |
| Change menu options or sniff controls | [Menu and controller hooks](mappings.md#menu-and-controller-hooks) |
| Edit formula multipliers | [Formula factors](../baserom/combat/formula-power.ts) and [alchemy families](mappings.md#alchemy-families) |
| Edit the ready outline or Equipment icon | [Portraits and sprites](mappings.md#portraits-and-sprites) |
| Edit controller inputs | [Button translation](../baserom/controls/buttons.ts), [ring shortcuts](../baserom/controls/rings.ts) and [prompts](../baserom/menu/prompts.ts) |
| Move map triggers | [Pyramid, Market and White Castle](../baserom/maps/) |
| Change charge behavior | [Bazooka](../baserom/controls/charge.ts), [running](../baserom/controls/running.ts) and [stamina](../baserom/controls/stamina.ts) |
| Change Dog form switching or rewards | [L-button handler](../baserom/dog/form.ts), [sniff dispatcher](../baserom/dog/sniff.ts), [growth](../baserom/dog/growth.ts) |
| Trace Player 3 | [Record reads](../baserom/reflection/record-reads.ts), [Hooks](../baserom/engine/hooks.ts), [reflection routines](../baserom/reflection/actors.ts), [symbols](../baserom/symbols.ts) |
| Adjust Pyramid logic | [Doors and timeline resets](../baserom/pyramid/doors.ts), [stairs, SELECT and water jump](../baserom/pyramid/transitions.ts) |
| Change a speaker or scene | [Professor](../baserom/events/professor.ts), [Blimp](../baserom/events/blimp.ts), [arena interruption](../baserom/events/arena.ts) |
| Edit words or redirects | [Dialogue banks](../baserom/dialogue/), [message and pointer encoder](../src/text.ts), [menu descriptions](../baserom/menu/descriptions.ts) |
| Windwalker/minimap | [Active native repair](../baserom/graphics/windwalker.ts); [withdrawn DSP-1 experiment](mappings.md#withdrawn-dsp-1-flight-experiment) |
| Trace reused cartridge data | [Seven relocations](../baserom/maps/relocations.ts) read directly from the clean input |
| Investigate raw data | [Expansion](../baserom/expansion/), [events](../baserom/events/), [engine](../baserom/engine/) and the [address-ordered 2.6 notes](../Build/Secret_of_Evermore_Casual_Run_v2.6.asm) |

For an emulator address, find the TSV row whose CPU range contains it. For example, the panel restore routine at `$FCEB70` is at file offset `$3CEB70`. Search for `0xFCEB70` in TypeScript or `$FCEB70` in the legacy notes. The TSV covers module writes, excluding the generated checksum. Gaps can hold native code, implicit zero operands or padding. A gap alone does not establish free space.

## Make an edit

**Map lookup.** Run `npm run map -- pyramid 25 61` to inspect a local X/Y cell without a cartridge dump. Append the clean ROM path for [compressed White Castle records](mappings.md#white-castle-compression). Map names are `pyramid`, `market` and `white-castle`. The [mapping guide](mappings.md#grids) explains record sharing and trigger offsets. The inspector decodes both background tilemap words, collision flags and the [ordinary sprite mask/base pairs by actor level](mappings.md#sprite-depth-visibility-and-draw-order); see [record words](mappings.md#record-words), the [map display header](mappings.md#map-display-header) and the optional [pixel foot probe](mappings.md#native-foot-profile-geometry).

**Dialogue.** Search for the spoken phrase. In [bank F1](../baserom/dialogue/bank-F1.ts), changing “Found a trade good.” to “Found a trade item.” preserves all 19 bytes.

```ts
...message(0x001B, 0xF16800, 19, "Found a trade item."),
```

Each `message` combines its display ID, CPU address, byte capacity and text. The builder emits the pointer and adds a NUL terminator. Shorter text is padded with zeros. An edit exceeding the slot fails. Use the existing `line` format for fixed-length fragments without a confirmed standalone pointer. Preserve control bytes such as `\x86` and character substitutions. Use ASCII for new prose. The length check catches accidental size changes. For longer text, find a verified allocation, include the appropriate terminator and repoint every caller. The builder does not wrap, compress or relocate text automatically. Display ID `0x001B` is a byte offset into the table at `$D1D000`. The [text encoder](../src/text.ts) stores uncompressed lower-half targets. Compressed native text uses bit 23 and remains separate.

**Events.** The [event helpers](../src/event.ts) pack addresses from upper half-banks starting at `$D28000`. For example, `call(0xFCEB70)` emits `29 70 6B 15`. In the Pyramid, each door row ties the release trigger to a saved flag, panel and initializer. Both map entry and timeline reset consume the same rows. The transition module computes branch lengths and separates pre-reunion logic from the original path. The staircase and SELECT builders calculate branch displacements from their bodies. See the [event mapping notes](mappings.md#events) before changing the remaining literal operands.

**65816 code.** The [instruction subset](../src/cpu.ts) encodes explicit addressing modes. For example, `op(0xF00B83, "CMP_imm", cap)` emits a 16-bit immediate comparison. Relative branches accept a CPU target and check displacement. Addresses stay fixed. Changing instruction lengths requires reviewing following addresses, branch targets, register widths and other callers. The linker checks collisions and bounds but cannot verify runtime CPU state.

**New module.** Export an array of patches, import it in the manifest and add a named entry. Move any existing writes out of the old module first. Use [write, hex, repeat and line](../src/patch.ts) for raw data. Run the tests, rebuild and inspect the TSV. For behavior changes, playtest the affected paths before updating any release baseline.

## Porting limits

The [ROM profile and linker](../src/rom.ts) assume a headerless USA HiROM. File offsets equal canonical CPU addresses minus `$C00000`. Banks `$C0–$EF` come from the cartridge and `$F0–$FF` are expansion space. Hardware, WRAM, SRAM, mirrored addresses and packed pointers follow other rules. The checksum occupies `$C0FFDC–$C0FFDF`.

For another revision, compare the original bytes at each hook, re-map native routines and tables, check copied ranges and confirm the event and text encodings. Changing the input hash alone is unsafe. Shared hooks and fixed addresses also mean that removing a module can leave dangling calls. Undecoded data stays in bank files until its purpose is established. The original ASM retains detailed native references and historical commentary. Future edits belong in TypeScript.
