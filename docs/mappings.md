# Secret of Evermore ROM mapping guide

This index pairs Casual Run edits with evidence for the US cartridge layout. Upstream links pin the exact revisions inspected. Expansion addresses belong to this hack. A reference for a native format does not establish what a relocated block does.

Use the generated TSV to find which module owns an address. For example, CPU `$FCEB70` corresponds to file offset `$3CEB70`. The CPU column uses canonical HiROM banks `$C0–$FF`. Upstream code often uses mirrors such as `$928000` for `$D28000`. Only convert known ROM addresses this way. The [original ASM notes](../Build/Secret_of_Evermore_Casual_Run_v2.6.asm#L27-L81) distinguish CPU, runtime and file coordinates. For release hashes use the [verified build guide](README.md#build-and-verify-the-current-development-version).

## Maps

[SoEScriptDumper's US constants](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L19-L29), [directory reader](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2850-L2871) and [trigger decoder](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2896-L2950) establish the format used in [maps.ts](../src/maps.ts). The directory begins at `$DFFDE7`. Each four-byte slot starts with a three-byte address. Keep the fourth byte intact. After 13 header bytes, each list stores its byte length followed by six-byte rectangles in Y1, X1, Y2, X2, script ID order. The ID occupies two bytes.

| Map | Directory slot | Original → relocated | Step / action triggers | First address after lists |
| --- | --- | --- | ---: | --- |
| [Market](../baserom/maps/market.ts) | `$DFFE0F` | `$DFAAEB → $FC0000` | 11 / 58 | `$FC01AF` |
| [Pyramid lower floor](../baserom/maps/pyramid.ts) | `$DFFF3B` | `$DED770 → $F01000` | 47 / 24 | `$F011BB` |
| [White Castle Dog Maze III](../baserom/maps/white-castle.ts) | `$DFFFB3` | `$DCF0C2 → $FF3000` | 28 / 0 | `$FF30B9` |

The first four header bytes store the trigger origin X/Y and grid width/height. The remaining fields now use the named [mapHeader encoder](../src/maps.ts). [Seven clean-cartridge copies](../baserom/maps/relocations.ts) supply unchanged intervals. Their boundaries indicate matching bytes, which can span multiple resources.

### Map display header

Offsets are relative to the map directory target, not the grid resource.

| Offset | Field | Native consumer |
| --- | --- | --- |
| +0, +1 | Origin X/Y | `$D08F80–$D08F8F` loader; `$0F86/$0F88` |
| +2, +3 | Width/height in 16-pixel cells | `$08EE/$08F0` |
| +4 | Main screen layer mask (TM) | `$D0901C → $212C`, also `$0F80` |
| +5 | Subscreen layer mask (TS) | `$D09025 → $212D`, also `$0F81` |
| +6 | Color math control (CGADSUB) | `$D0902E → $2131`, also `$0F82` |
| +7 | Color math/window selection (CGWSEL) | `$D09037 → $2130`, also `$0F83` |
| +8 | Scroll/effect mode | `$D09040 → $7E241F`; see the six [scroll cases](#scroll-and-parallax-modes) |
| +9–10 | Camera flags | `$D09046–$D0904A → $0F84`; bit 14 caps automatic camera Y at `$D09ECC–$D09EE1` |
| +11–12 | Word skipped by this loader | `$D0904D–$D0904E`; all 127 native headers contain zero, purpose still unknown |
| +13–14 | Step trigger list byte length | `$D0904F → $1062` |

The [SNES PPU register reference](https://snes.nesdev.org/wiki/PPU_registers) documents the bit meanings of TM, TS, CGADSUB and CGWSEL. Pyramid sets `$17/$01/$42/$02` for these four fields; Market and White Castle set `$17/$00/$00/$02`. All three relocated headers select normal scrolling with both trailing words zero.

### Scroll and parallax modes

The US engine indexes two six-word dispatch tables in bank D0. The initialization call at `$D092C2` uses `$D08E74`; the position-update calls at `$D09537/$D09884` use `$D08E68`. The scroll shadows at `$010E/$0110` (BG1) and `$0112/$0114` (BG2) go to the PPU at `$C0834C–$C08379`. The named `scrollMode` constants preserve the selector in the [map header encoder](../src/maps.ts).

| Mode | Initialization | Update | Confirmed effect | Native maps |
| --- | --- | --- | --- | --- |
| 0 | `$D09A81` | `$D09A98` | Both layers follow the scroll position | 118 |
| 1 | `$D09AAA` | `$D09ACF` | BG1 follows a leader-relative offset; writes changing mosaic to `$2106` | `$4B` Oglin cave |
| 2 | `$D09B3B` | `$D09B75` | BG1 parallax; initial scale bytes `$14/$14` | `$22/$31/$38/$41/$5B/$6A` |
| 3 | `$D09B58` | `$D09B8E` | BG2 parallax; initial scale bytes `$0C/$0C` | None (native code available) |
| 4 | `$D09BFF` | `$D09C9E` | 28-column fetch window, timed horizontal scroll updates in bands | `$1D` Nobilia arena |
| 5 | `$D09C33` | `$D09D45` | 32-column fetch window, alternate horizontal scroll bands | `$52` top of Volcano |

Modes 2 and 3 use the shared multiplication helper at `$D09BA7`. Mode 2 also makes the sprite positioning routine at `$CFC7E8–$CFC803` use BG1 scroll shadows for actors on level zero. Modes 4 and 5 install a timed callback at `$D09C3B` that writes BG1/BG2 horizontal scroll registers `$210D/$210F`; the two modes use different coefficient and position tables. The labels describe native code paths, not a claim that the visual effects were independently replayed here. See the [US room reference](https://github.com/r-bin/everscript-vscode/blob/132697ff4f2c9bdef96f37cae9da6624f5501346/docs/map-format/room-reference.md#4-header-13-bytes) and [map movement/camera reference](https://github.com/maluramichael/secret-of-evermore-re/blob/40979e22b784d33ab4a0a87e7b8d65129bd7e8d2/docs/movement.md#camera-909e98) (PAL addresses differ).

The first trailing word is named `cameraFlags`: on the automatic camera path, `$D09ECC` checks `$4000` and caps `$C1` at `$0617 - $60` before applying normal map bounds. The menu setup at `$CEA0F5–$CEA0FD` stores menu-owner Y minus 13 in `$0617`. The explicit scripted camera override bypasses this check. A scan of all 127 native US headers finds **both trailing words zero**; the second word remains `unreadWord` because this loader advances past it with two INYs. Do not infer other flag meanings or discard the field. No relocated header changes its value.

### Camera target and flag lifecycle

The camera update at `$D09E99–$D09FC8` preserves the previous scroll target in DP `$12/$14`. A negative scripted X word selects the automatic path; a nonnegative X copies the scripted X/Y directly to DP `$BF/$C1` and skips the automatic target calculations. Both paths still share speed limiting, scroll offsets and final physical map clamping.

| Address (WRAM unless otherwise indicated) | Role / evidence |
| --- | --- |
| `$242B/$242D` | Scripted target X/Y; both initialized to `$FFFF` at `$D08F14–$D08F1E`. X's sign selects the path at `$D09EA1`. |
| `$0F42/$143A` | Primary leader and secondary camera actor offsets; nonzero entries supply actor coordinates (+$1A/+$1C) at `$D09EB0–$D09EC9`. Menu setup assigns its owner to the secondary target at `$CEA0E4–$CEA0FD`; cleanup clears it at `$CEAD91`. |
| `$240F/$2411/$2413/$2415` | Left/right/top/bottom dead-zone margins, default 72/72/104/56 pixels (`$D08EBF–$D08EDA`). `$D09FC9–$D0A000` adjusts the target if either followed actor leaves this rectangle. |
| `$0F84` | Header camera flags. `$D0904A` stores the header word; `$D09ECC` tests bit 14 on the automatic path. Menu cleanup at both `$CE9834–$CE9839` and `$CEADAA–$CEADAF` clears bit 14 with TRB. |
| `$23E9/$23EB/$23ED/$23EF` | Automatic camera allowed left/top/right/bottom limits; `$D09EE1–$D09F21` clamps the target, subtracting 256×224 for far edges. |
| `$242F/$0F38` | Speed in sixteenths of a pixel per update; default `$0080` (8 pixels), fractional accumulator at `$0F38`. `$D09F21–$D09F8A` limits both axes by the same integer step. |
| DP `$BF/$C1`, `$C5/$C7`, `$59/$5B` | Camera target, additive offsets, and resulting physical scroll. `$D09F8B–$D09FAD` limits the latter to zero through `$08F6/$08F8`. |
| `$2401/$2403/$2405/$2407` | Target rectangle (X, X+256, Y, Y+224), written at `$D09FAF–$D09FC4`. |

No direct setter of bit 14 beyond the unrestricted header load has been confirmed. The direct read and two clear paths establish its effect, not whether it is actually set during native gameplay. The remaining 15 flag bits and the skipped word +11–12 remain unknown; indirect access has not been ruled out. [decodeCameraFlags](../src/maps.ts) exposes the known bit and preserves the unclassified mask. Use read/write watchpoints on `$7E0F84` when investigating menu and scripted camera behavior.

### Map palette families

The palette list follows the action triggers. The loader saves this cursor at `$D09085`, calls `$90D020`, then uses its count to locate the following palette-cycle list. Each family ID is a little-endian word following a one-byte count. See the [reverse-engineered room format](https://github.com/maluramichael/secret-of-evermore-re/blob/40979e22b784d33ab4a0a87e7b8d65129bd7e8d2/docs/maps.md#L390-L408) and its US palette-base note; verify US addresses independently of the European examples.

The US routine at `$D0D05C–$D0D080` multiplies each family ID by 32, adds `$C322` and initiates a 32-byte DMA from bank `$9C` to WRAM starting at `$7E61A7`. With the initial map-load cursor zero, it loads up to seven families into CGRAM rows 1–7 (row 0 is separate). The canonical ROM base is `$DCC322`. A color address is `$DCC322 + 32 × family + 2 × index`, with indices 0–15.

The [palette edit](../baserom/graphics/map-palettes.ts) at `$DCD56F` is the high byte of family `$92`, color index 6 (`$DCD56E`). It changes the BGR555 word from `$08A3` to `$17A3` while inheriting the low byte. The following are the confirmed direct consumers of family `$92` in the initial US map lists (map labels from [SoEScriptDumper](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L29-L158)):

| Map | Area | CGRAM color index |
| --- | --- | --- |
| `$25` | Fire Eyes' Village | `$46` |
| `$33` | Strong Heart's Exterior | `$66` |
| `$36` | Fire pits | `$76` |
| `$38` | South jungle | `$36` |
| `$41` | North jungle | `$66` |
| `$5C` | Raptors | `$56` |
| `$66` | West of swamp | `$66` |
| `$69` | Volcano path | `$36` |

This is a shared background color, not an established actor palette or specific tile. The [BGR555 format](https://github.com/black-sliver/SoETilesViewer/blob/57ea193df1ad00dbd51341707f3488f42c2c2c15/colormap.h#L14-L24) gives red, green and blue as five-bit fields. Here the channels change from (3, 5, 2) to (3, 29, 5). A debugger can verify the affected graphics and any later palette-cycle changes.

### Grids

The [grid encoder](../src/maps.ts) stores a row-major array of **record IDs**. The values in the source are zero-based decimal indexes. The ROM stores the corresponding work RAM offsets. Each cell occupies two bytes and each expanded record occupies eight. The offset equals `2 × width × height + 8 × ID`. The first word of the grid payload is a cell, even when it happens to equal the preceding decoded length.

| Map | Origin X,Y | Cells | First cell | Record source |
| --- | --- | --- | --- | --- |
| [Market](../baserom/maps/data/market-rows.ts) | 5, 3 | 48 × 76 | `$FC0452` | [1,807 triples](../baserom/maps/data/market-records.ts) from `$FC20DA` |
| [Pyramid](../baserom/maps/data/pyramid-rows.ts) | 6, 13 | 120 × 73 | `$F014BF` | [1,074 triples](../baserom/maps/data/pyramid-records.ts) from `$F05937` |
| [White Castle](../baserom/maps/data/white-castle-rows.ts) | 0, 0 | 128 × 70 | `$FF31B0` | 336 [editable records](../baserom/maps/data/white-castle-records.ts) in the mode-3 block at `$FF77B3` |

**How to check the layout in a debugger**

1. At `$D08F63` the loader indexes the [native directory](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2850-L2870) by four times the map ID. Follow the reads through `$D08F80–$D08FC6`. The first two bytes go to `$0F86/$0F88`. Width and height go to `$08EE/$08F0`. The engine multiplies each dimension by 16 for pixel dimensions.
2. At `$D09170–$D091A1` the game sets the destination bank to `$7F` and calls `$8C988D` for the grid and the following resource. The mirror at `$CC988D` reads a mode and decoded length. Mode zero copies the following words. An outer length precedes the mode byte and includes the three-byte inner header. For White Castle the five bytes at `$FF31AB` are `03 46 00 00 46`. Therefore the grid spans `$FF31B0–$FF77AF`. The old interpretation began one word too early.
3. The next three bytes in each of these maps are `01 00 00`. The second block has its own length and mode. At `$D091AF–$D09250`, the routine divides the second decoded length by six and rearranges each six-byte entry into an eight-byte record, clearing the last word. The Market and Pyramid write uncompressed triples. The first two words are background tilemap entries; the third is a collision/movement word (see below).
4. At `$CFAC83–$CFAD09`, the game selects the action or step list, shifts the probe coordinates right four bits and adds the header origin. Comparisons reject coordinates below the minimum or at/above the maximum. Action checks move the probe forward first. Supply the **probed cell** to the [inspector](../src/inspect-map.ts).

Run `npm run map -- pyramid 25 61` without a ROM. In 2.6 this gives cell `$F04E21`, record 729 at `$F06A4D`, and step trigger `$0D98` at adjusted coordinates (31, 74). Another cell shares that record. Change the ID in one row to affect a single cell, or edit the record to affect all its uses. The inspector reports the sharing count, each layer’s tile index, palette, priority and flip flags, and the decoded collision fields. The optional [static foot probe](#native-foot-profile-geometry) models only the native shape check, not game state.

### Record words

All three maps use the same `MapRecordWords` tuple, `[bg1, bg2, collision]`. The two graphics words are PPU tilemap entries, not sprite IDs or indexes in the map-record array.

| Byte offset in expanded record | Role | Native evidence |
| --- | --- | --- |
| +0–1 | BG1 tilemap entry | `$D09379` sets `$02=$0000` and `$26=$0000`; the common renderer writes to VRAM word address `$0000` |
| +2–3 | BG2 tilemap entry | `$D093AA` sets `$02=$0400` and `$26=$0002`; the same renderer writes to VRAM word address `$0400` |
| +4–5 | Collision/movement word | `$D095BF–$D095C8` reads `$7F0004,X` into `$50`, then calls `$909DE8`; the separate path at `$CF9F34–$CF9F3D` does the same |
| +6–7 | Zero on load | `$D091AF–$D09250` expands the stored triple; this word is not in the resource |

The renderer at `$D093DF` writes `$02` to VMADD (`$2116`); at `$D09460–$D09465` it reads the grid cell's bank-$7F offset and loads the selected word using `LDA ($26),Y`, then writes it to VMDATA (`$2118`). Native initialization at `$CEE0A1–$CEE0BE` sets BG1SC to `$00`, BG2SC to `$04` and BGMODE to `$39` (Mode 1, 16×16 BG1/BG2 tiles). The changed-cell update at `$D0A739–$D0A79F` independently compares both layer words before queuing updates.

According to the [SNES tilemap format](https://snes.nesdev.org/wiki/Tilemaps), each layer word contains:

| Mask | Meaning |
| --- | --- |
| `$03FF` | Tile number (relative to the layer's graphics base) |
| `$1C00` | Palette number (bits 10–12) |
| `$2000` | Priority bit |
| `$4000` | Horizontal flip |
| `$8000` | Vertical flip |

The [inspector](../src/inspect-map.ts) decodes these fields without changing the stored words. For example, Pyramid (25, 61) uses `$101F $101F $101F`: both graphics entries select tile `$01F`, palette 4, without priority or flips. The third identical number is interpreted as collision data, not another graphics layer.

### Collision flags and actor context

[collision.ts](../src/collision.ts) decodes the native record word and models the shape evaluator at `$D09DE8–$D09E72`. The [US collision reference](https://github.com/r-bin/everscript-vscode/blob/132697ff4f2c9bdef96f37cae9da6624f5501346/docs/map-format/map_collision_mechanics.md) and [PAL movement traces](https://github.com/maluramichael/secret-of-evermore-re/blob/40979e22b784d33ab4a0a87e7b8d65129bd7e8d2/docs/movement.md#cell-word-record-word-2) supply additional context. The following addresses and branch conditions were checked against the clean US ROM.

| Mask | Native meaning / consumer |
| --- | --- |
| `$000F` | Shape index, or motion index when `$2000` is set |
| `$0030` | Two-bit movement level (0–3); compares with actor level word at DP `$44` |
| `$0040` | Level-transparent cell: uses its own shape on the same level, returns zero on other levels |
| `$0080` | No meaning established; preserve |
| `$0F00` | Actor/depth group; shape restrictions for groups 3, 5 and 7 |
| `$1000` | Sprite depth/priority flag; native draw selection at `$CFC7A9` (also depends on group and level) |
| `$2000` | Terrain motion; remaps shape on certain paths and changes pending movement in `$CFAD9F–$CFADAF` |
| `$4000` | Step-on trigger gate, read at `$CFB07B`; absence resets the current script latch `$2429` |
| `$8000` | Action-trigger gate in the cell in front of the Boy, read at `$CFCE43`; the native B-button path then searches the action trigger list |

The shape evaluator treats group 3 as solid for actor offsets below `$4E89`, group 5 as solid for Dog (`$4F37`), and group 7 as solid for actor offsets at/above `$4E89`. The exact offset comparisons matter for additional actors in Casual Run. Other group values may have rendering or action effects: group 8 suppresses the ordinary native sprite path at `$CFC784` unless the flagged-actor override applies; group 4 selects a different priority mask at `$CFC7AF`; group 9 affects the post-action weapon branch at `$CFCE4E`. These are not additional shape gates.

After the actor-group test, a level-transparent cell returns its nibble only for the matching level, otherwise zero. For an ordinary cell, the native decoder evaluates `(word - levelWord) & $30`. On zero it returns the nibble (if bit 13 is set, instead indexes the 16-word terrain table at `$D09E73`). On difference `$10` it permits only that terrain-table path; difference `$20` returns 15; difference `$30` returns 15 unless the actor's level word has bit 6, in which case it takes the matching-level path. All 16 terrain entries are zero in the native US ROM and current development ROM. Bit 13 alone is therefore not an unconditional promise of passability.

Bit 7 is not universally zero: in the current Market/Pyramid/White Castle record sets it occurs in 351 of 1,807, 255 of 1,074 and 56 of 336 records respectively (counting records, not cells). The native shape selector and the sprite mask selector do not use it, as verified by exhaustive shape/level/group and sprite-mask tests including that bit. Its significance in other routines is not established; preserve it.

The target-level routine at `$CFA946` updates DP `$44` before the shape check: bit 6 in the target keeps the actor's level and clears the actor's bit 6; terrain motion without bit 6 sets the destination level and actor bit 6. Otherwise ordinary level matching applies. See `$CFA91F–$CFA961`. The static helper takes **the post-level-check word**, not an assumed level from the target tile.

### Sprite depth, visibility and draw order

The native sprite selector at `$CFC773–$CFC823` reads the actor's **cached** cell word at actor +$3C, not a newly probed foot position. The cache is populated by `$CFC33A–$CFC347` and refreshed at `$CFAFE5–$CFAFF1`: actor +$3A is the grid offset, the word there is the expanded record offset, and record +4 is the collision word.

The first matching rule determines the attribute mask/base pair in DP `$06`:

| Condition | Selected pair / effect |
| --- | --- |
| Actor +$10 has bit `$0400` and `$23C1` is nonzero | `$CC30`; bypass the cell-group and level tests |
| Cell group 8 | Return zero, clear DP `$08` and actor +$84; ordinary sprite submission suppressed |
| Actor level below cell level | `$CC30` |
| Actor level above cell level | `$CC20` |
| Same level and cell bit `$1000` set | `$CC30` |
| Same level, bit `$1000` clear, group 4 | `$FC20` |
| Otherwise | `$CC20` |

Actor level is actor +$18 masked with `$0030`, and cell level is the same mask of the cached word. `$23C1` is initialized to zero at `$D08EF1`; native script write examples include `$D3AD5F`, `$D49028` and `$DB86B3` (see the [US script dumper](https://github.com/black-sliver/SoEScriptDumper/tree/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2)). The override bypasses group-8 suppression, but not subsequent screen clipping. Actor +$0C is ORed into the pair at `$CFC7C6–$CFC7CE`; if the word is zero the engine ORs `$0200` instead.

The generic sprite renderer at `$C09042–$C09044` removes bit 0 of the mask (the resource size bit). In the ordinary 8×8 attribute path at `$C091C7–$C091CE` / `$C0938E–$C09395` it writes `((resourceByte & maskHigh) + baseLow) & $FF` into the work RAM OAM table at `$7EABE1 + index`. Cached 16×16 paths at `$C092A1–$C092B5` / `$C09433–$C09447` also OR in a tile-page bit. See [SNES OAM attributes and priority](https://snes.nesdev.org/wiki/Sprites): bits 4–5 of the final attribute byte control priority against background layers. Before actor-specific attributes are combined, CC clears those resource bits, whereas FC retains them. The CC20/CC30 pairs supply base priorities 2/3; FC20 **adds**, rather than ORs, the resource priority bits to the base and can carry into other attribute bits. Do not treat the pair as an unconditional final priority or infer a simple behind/in-front rule for all resources.

The remaining selector computes screen coordinates and the sort key:

- At `$CFC7D0–$CFC7DE` actor X/Y (+$1A/+$1C) minus DP `$59/$5B` give screen X/Y. Level-zero actors on scroll mode 2 instead subtract BG1 scroll `$010E/$0110`, adding one to screen Y.
- At `$CFC805–$CFC823`, compute `(64 + 2 × ((actorLevelWord & $30) XOR $30) + screenY) & $FFFF`. If this intermediate is below 512, add 128; otherwise return zero. The key is stored in DP `$08` and actor +$84. Callers at `$CFC6C7` and `$CFC763` skip their ordinary draw paths when it is zero.
- At `$CFC71F–$CFC740`, actor height (+$1E) affects the primary sprite only: negative suppresses submission, positive shifts its screen Y upward by height divided by 16 (integer). A positive height at or above `$23C5` clears mask bits `$3000` and sets base bits `$0030`. The map-load default threshold is `$2000` (`$D08EE9`); scripts can write other values, e.g. `$0280` at `$D3AD63` or `$0500` at `$D6D6A7`. The sort key is calculated before this shift.
- At `$CFC6E8–$CFC700` and `$CFC740–$CFC755`, the ordinary sprite queue uses 15-byte descriptors: +4 sort key (secondary graphic uses key−10), +6/+8 screen X/Y, +$0A attribute pair. `$C0960A–$C09684` inserts into a sorted doubly-linked list using bucket anchors at `$50AD + ((key & $03C0) >> 3)`; `$C096BB–$C096FD` traverses from `$5127` toward lower keys and calls the generic renderer. Thus larger valid keys are submitted earlier; this is separate from the OAM priority bits.

[sprite-depth.ts](../src/sprite-depth.ts) exposes the mask selector, sort-key formula and generic per-part attribute calculation. The [map inspector](../src/inspect-map.ts) displays the ordinary selected pair for each of the four actor levels using the chosen static cell. It does not assume the actor's cached word, flags, elevation, attributes or runtime position. [Native-backed tests](../test/sprite-depth.test.ts) execute the selection branches for all 65,536 collision words and four levels, and test the override and mask arithmetic. Actual layer overlap and sprite culling still need emulator verification.

### Native foot profile geometry

The native foot test at `$D09561–$D09648` runs after the level check and returns carry set on success. It tests neighboring record shapes against two 16-entry pointer tables, `$D097D5` and `$D097F5`, whose words point into 22-byte profiles in bank D0. They encode thresholds for the actor's footprint, not literal 16×16 solid-pixel bitmaps. Shapes 4 and B share the profile pointers of 0; shape 0 bypasses the profile comparison. The profile bytes are read from the supplied ROM by [readCollisionTables](../src/collision.ts), rather than duplicated into the patch.

For target pixel X/Y in the map (relative to the map's grid, not the trigger origin):

1. With the default loader bounds, require `14 ≤ X < width×16−14` and `7 ≤ Y < height×16−7`. The loader establishes these at `$D08FD5–$D08FF2`.
2. Begin in the row containing Y−3 and the column containing X−8. The row threshold index is `((Y−3) & 15) + 6`; the column threshold is `((X−8) & 15) + 16`.
3. Resolve the left cell's blocking shape. If nonzero, compare its from-profile threshold with the column threshold. If from is greater or equal, skip both cells in that row; otherwise a to threshold greater or equal blocks.
4. Test the right cell the same way, adding 16 to its profile thresholds, except that a passing comparison simply proceeds to the next row.
5. Decrease the row threshold by 16 and advance the grid by one row until the threshold is negative. If no comparison blocked, the shape check succeeds.

The inspector now shows the individual collision flags as well as each BG word. It can also evaluate this isolated native shape check using the edited static grid and the original profile tables:

```sh
npm run map -- pyramid 25 61 base.sfc --probe 8 8 0x4e89 0x10
```

The four probe arguments are pixel X/Y **within the selected cell**, actor WRAM offset and DP `$44` after the level check (hex or decimal). The example probes map pixel (408, 984) with Boy's address and level word `$10`. It reports the failing cell or success. This does not simulate runtime object stamps, actor collisions, changing bounds, level acceptance or the movement controller. The [collision tests](../test/collision.test.ts) verify native table pointers, bounds and evaluator behavior.

For terrain motion, the native dispatch table at `$CFAF28` uses the low nibble when bit 13 is set and actor +$12 bit 2 is clear. Nibbles 1 and 2 invoke conditional stair shear at `$CFADB2/$CFADD1`; 8–F add the following signed deltas to the pending movement: N (0,−2), NE (+1,−1), E (+2,0), SE (+1,+1), NW (−1,−1), W (−2,0), SW (−1,+1), S (0,+2). Nibbles 0 and 3–7 take the ordinary movement path. See the [native motion reference](https://github.com/r-bin/everscript-vscode/blob/132697ff4f2c9bdef96f37cae9da6624f5501346/docs/map-format/map_collision_mechanics.md#6-drift-and-sliding--the-low-nibble-is-the-direction).

The trigger inspector reports rectangle matches, not guaranteed events: the step/action gates above, actor state and trigger latch affect the actual dispatch. When editing trigger placement, inspect both the rectangle and the collision cells. The unclassified bit 7 and runtime interactions remain investigation tasks; the static draw rules are documented in [sprite depth](#sprite-depth-visibility-and-draw-order).

### White Castle compression

Run `npm run map -- white-castle 104 9 base.sfc` with a clean unheadered US ROM. In 2.6, cell `$FF3B80` uses record 87 at `$7F48B8`. Its words are `$2C2E $2904 $8D4A`. Two cells share that record. The step trigger is `$149A`. Omit the ROM path to see the cell, sharing count and triggers alone.

To change both cells, add `[87, [0x2C2E, 0x2904, 0x8D4A]],` to [changes](../baserom/maps/data/white-castle-records.ts) and edit the desired word. To change just one cell to another existing record, edit its ID in [the grid](../baserom/maps/data/white-castle-rows.ts). The first two words use the tilemap bit fields above; see [collision flags](#collision-flags-and-actor-context) before editing the third word.

| Location | How to read it |
| --- | --- |
| `$DCFAD3 → $FF77B3` | The [relocation](../baserom/maps/relocations.ts) preserves the original slot. Header `83 04 03 E0 07` gives 1,155 bytes after the length, mode 3 and 2,016 decoded bytes. The next byte outside the slot is at `$FF7C38`. |
| `$CC98C9–$CC9A45` | The [decoder](../src/mode3.ts) reads most significant bit first. A one introduces an eight-bit literal. A zero introduces a one-based 12-bit dictionary position and a four-bit length minus two. Position zero ends the stream. The 4 KiB dictionary starts at `$7FA000` and permits overlapping copies. |
| `$7F4600–$7F507F` | 336 expanded records occupy eight bytes each. The three stored words precede a zero word. |

The decoder stops at the declared output length because the trailing zero code can extend past the packed slot. Unchanged records retain the original stream. For edits the encoder chooses the least costly sequence of literals and copies, reserves a full terminator and pads the remaining space. It rejects overflow. Encoding is limited to blocks that fit in one dictionary.

The [resource tests](../test/resources.test.ts) include an independent comparison with all 10,842 bytes of [Market records](../baserom/maps/data/market-records.ts) decoded from `$DFBA22`. Set the environment variable `SOE_ROM` to the clean US ROM path before running `npm test` to include that check and a White Castle edit. See the [ROM access helpers](https://github.com/black-sliver/SoETilesViewer/blob/57ea193df1ad00dbd51341707f3488f42c2c2c15/rom.h#L53-L84) for cartridge addressing. The compression details above come from the US loader.

## Events

The [pointer conversion](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L408-L419) and [script-table initialization](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2818-L2823) explain the two steps in [Pyramid routes](../baserom/pyramid/transitions.ts). Add the word at `$D28000` (`$0294` on this build) to obtain `$D28294`. Add the trigger ID as a byte offset, then unpack the three-byte target into an upper half-bank. For example, trigger `$0099` selects `$D2832D`, whose bytes `80 66 15` resolve to `$FCE680`.

| Editing question | Reference and remaining uncertainty |
| --- | --- |
| Who moves through a staircase? | [Entity selectors](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L473-L487), [current-player condition](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L879-L884), [map IDs](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L85-L91) and [map change](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1495-L1513). Map coordinates are in units of eight pixels. |
| What happens on SELECT? | [Character switch](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2243-L2256), [control opcodes](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2689-L2705) and [script assignment](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1663-L1683). The precise role of the assignment operands and several [global script IDs](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L566-L583) still needs a runtime trace. |
| Which bit is being changed? | [Flag and variable reads](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L730-L761), [writes](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1296-L1312) and [byte/word stores](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1400-L1420). For a permanent flag, add the index divided by eight, rounded down, to `$2258`. The low three bits select the bit. |
| Why do duplicate rewards skip the message? | [Magic Gourd ownership](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L896-L908), [Crusader Sword ownership](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L987-L992) and [unwindowed text](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1835-L1846) correspond to [rewards.ts](../baserom/events/rewards.ts). The [release notes beside the original routine](../Build/Secret_of_Evermore_Casual_Run_v2.6.asm#L58068-L58116) document the equipment side effects. |

[Panel scripts](../baserom/pyramid/panels.ts) use the entity attached to the script and state at `$235F`. For example, `npm run map -- pyramid 85 36` finds action `$0E37`. Its pointer at `$D290CB` leads to `$F7F1C0`. Use the [condition decoder](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L731-L766) to distinguish these tests from the staircase selection check. [Timeline initialization](../baserom/events/timeline.ts) preserves a real difference between two near-identical routines. `$FC801E` clears flag `$046B` and writes a word at `$2355`. `$FD8000` sets the flag and writes a byte.

### Native event edits

The former D2–DB bank files are now organized by feature. Search for the CPU address in `baserom` or look up its owner in the generated address map. For operand edits the new entry often begins at the instruction opcode, a few bytes earlier than the corresponding ASM write. SoEScriptDumper can print the same code in banks 92–9B. For example, `$95E749` maps to `$D5E749`.

| Edit | Location and evidence |
| --- | --- |
| Loot and hut limits | [Inventory comparisons](../baserom/events/inventory-limits.ts) start at `$D2A5EC` with a 46-byte stride. Each tests a counter at `$2315–$231B` plus the word at `$2461` against 9. In this [expression](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L796-L827), `$29` pushes the value and `$39` encodes 9. Compare the [2.6 operand changes](../Build/Secret_of_Evermore_Casual_Run_v2.6.asm#L6167-L6196). The two hut comparisons are retained separately because [New Game Plus](../baserom/events/new-game-plus.ts) redirects the original entry. |
| Mansion exterior | [Map 03](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L162-L166) uses [the sequence at $D2EF99](../baserom/events/mansion-exterior.ts). Opcode [1B](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1477-L1493) writes coordinates scaled by eight. [Walking](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1930-L1944), [facing](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1985-L1998) and [waiting](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1563-L1580) use entity operands. Keep the two consecutive display IDs `$0558` and `$055B` in one window and resume at `$D2F022`. Confirm entity 2 in an emulator before naming it. |
| Shops | [Prices](../baserom/events/prices.ts) groups eight [stock instructions](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2128-L2147) by selector. Edit the third column to change the 16-bit price. The [shop item directory](#native-shop-item-ids) translates these operands; they are not equipment record IDs. |
| Monk and market | The [monk](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L378-L382) uses the same 500 for the [funds check](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1273-L1293) and [deduction](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2037-L2053). The [hidden sale](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L406-L411) computes `$2447 = $2312 × 0 + 100` and branches to `$D5E8C6`. Its eligibility check still includes the flag alternative at `$2258` bit 1. |
| Save prompt | [Save points](../baserom/events/save-points.ts) owns the directory entry `$D28294 + $0B91 = $D28E25`. It contains the three-byte canonical pointer to `$F69500`. The other callers use opcode `$29` before the pointer. Check the [original entry](../Build/Secret_of_Evermore_Casual_Run_v2.6.asm#L6015-L6035) before porting. |
| Scene conditions | [Native scenes](../baserom/events/native-scenes.ts) covers the [NPC spawn edits](#native-npc-spawn-ids), [Tiny's gate](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L378), trigger IDs `$F0` and `$F3` and [Tinker](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L487). Keep the zero-distance branch at `$D98C25` and the [duplicated test](../baserom/events/scene-variants.ts) at `$D895D3` for 2.6 parity. Their gameplay effects still need tracing. |
| Dialogue | [Inline windows](../baserom/dialogue/inline-windows.ts) preserves fixed slots. [Relocated windows](../baserom/dialogue/windows.ts) pairs each of 31 original callers with its expansion entry. The first two omit the leading `$5A`. [Final scenes](../baserom/dialogue/final-scenes.ts) controls whether a message opens a preset and whether it clears afterwards. See the [display opcodes](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1826-L1852). |

The [native event tests](../test/native-events.test.ts) check branch destinations, paired callers and the mansion scene boundary. With `SOE_ROM` set they also compare the nine limit expressions and eight stock operands to the original US ROM.

### Native NPC spawn IDs

Opcode [BA](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2679-L2687) takes three bytes: spawn ID, X and Y (map units). The native handler at `$CCDCD9` doubles the first byte and looks up a word in `$CEB55A`; the word identifies a character record in bank CE. The actor constructor at `$CFB0B8–$CFB0C3` stores the record offset at actor +$60. This is a different ID space from the 74-byte character records.

| Spawn ID | Character record | Native record name |
| --- | --- | --- |
| `$08` | `$CEB87E` | Old woman |
| `$26` | `$CED2CC` | Skelesnail |
| `$56` | `$CEC04C` | Legendary Viking |

[Native scenes](../baserom/events/native-scenes.ts) removes the Skelesnail load at `$D3AD75` (map `$59`, Quicksand desert; coordinates `$1B,$71`) using four no-ops. At `$D4E267` (map `$51`, village huts), the original Old woman load becomes Legendary Viking, at the unchanged coordinates `$33,$11`. The hut selector is `$234B == 2` and talk script `$1848` remains unchanged. The names identify the ROM records, not a verified in-game NPC appearance or dialogue. See the [native event tests](../test/native-events.test.ts).

### Native shop item IDs

Opcode [89](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2128-L2147) evaluates the item expression at `$CCE2C3` and uses the byte table at `$CCE311` to translate it to a selector in `$0B95`; the price goes to `$0BC5`. IDs below 8, below $30, and $30 or higher select item, equipment, and ingredient lists respectively. For equipment the even selector is a byte offset into the word directory at `$C43894`. The resulting bank C4 record has a name pointer at +4. For an ingredient, the code at `$CE9C3D` reads a word from `$C45B10 + 2 × selector`; that word indexes the menu-object directory at `$CE8000`. The first record word points to its name in bank C4.

| Shop operand | Selector | Record name | Casual Run price |
| --- | --- | --- | --- |
| `$28` | `$42` | Dragon's Claw | 1,900 |
| `$10` | `$12` | Shining Armor | 1,800 |
| `$1C` | `$2A` | Knight's Helm | 1,900 |
| `$13` | `$18` | Virtual Vest | 28,800 |
| `$1F` | `$30` | Brainstorm | 26,400 |
| `$2B` | `$48` | Virtual Glove | 28,800 |
| `$3C` | `$0C` | Feather | 600 (two shop entries) |

Feather selects menu-object offset `$0126`, record `$CE83B4`, name at `$C46CE4`. Compare the [ingredient IDs](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L656-L678). The named constants in [prices.ts](../baserom/events/prices.ts) retain the original encoded widths and eight stock sites.

### New Game Plus

Start with [new-game-plus.ts](../baserom/events/new-game-plus.ts). The entry at `$FA8000` is called from `$D4D12A`. It uses [the time travel question](../baserom/dialogue/bank-F9.ts) and [the experiment question](../baserom/dialogue/bank-F2.ts). When tracing the menu, inspect the temporary answer word at `$2834 + $69`. The VM uses [a different base for temporary stores](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1406-L1415). The [branch helper](../src/event.ts) measures signed jumps from the end of the instruction.

| Reset entry | Pyramid call | Flag `$048C` | Branch to cleanup |
| --- | --- | --- | --- |
| `$FA8046` | `$FA81A2` | Set | `$FA81DC → $FA81FC` |
| `$FA8500` | `$FA865C` | Clear | `$FA8696 → $FA81FC` |

Both scripts clear 78 words. They clear `$225D` and `$225F` first, then every second address from `$2264` through `$22FC` except `$22DA`. This gap preserves the two bytes containing [weapon ownership and two Horace flags](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L987-L1003) during that loop. Both paths clear flags `$0530–$0537`, then call [the door reset](../baserom/pyramid/doors.ts) at `$FA8240`. It calls `$FC8000` and clears the four Pyramid latches.

To trace a later effect of `$048C`, compare [the two scene variants](../baserom/events/scene-variants.ts) at `$F7E100`. The short path skips the spear-loss text. Both paths clear `$04E0` at `$F7E12F`.

### Timeline initialization

[Timeline source](../baserom/events/timeline.ts) stores two near-identical scripts. The direct event call at `$DA879A` is `29 00 80 15` and targets `$FD8000`. The packed pointer for `$FC801E` is `1E 00 15` (or canonical `1E 00 35`); searching the built ROM finds only occurrences in unchanged cartridge data at `$C7E2A4/$E2ED0D/$E59B0F`, none preceded by direct-call opcode `$29`. No direct caller has been established for that alternate body. Indirect/script-directory dispatch remains possible. The [historical v1.33 recovery notes](https://github.com/andrewclunn/Secret-of-Evermore-Casual-Run/blob/e9b223d13e588d8f63191d12a7d66d1a0181314f/Build/Secret_of_Evermore_Casual_Run_v1.33.asm#L4980-L5005) describe the earlier Tinker/Windwalker entry-hook approach as superseded by the v1.02 Mungola-completion repair. The active call is inside the Mungola damage/kill script `$DA8791` (native talk/kill script directory ID `$1A85`), after the test on script state `$0200`; the [upstream script list](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L425-L437) identifies this script. This supports treating the alternate as historical, not proving it is unreachable. The `$D475C5` match for the other pointer also lies in unchanged cartridge data; unlike `$DA879A`, it is not a demonstrated call site.

The event flag identifier is a bit offset from WRAM `$2258`: byte address = `$2258 + (ID >> 3)`; mask = `1 << (ID & 7)`. The initial rows use names drawn from the pinned [SoEScriptDumper flag map](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L863-L1083). The remaining recovered names below are based on clean-ROM event producers and consumers. They identify native states, not newly verified timeline effects.

| ID | WRAM byte/mask | Native name |
| --- | --- | --- |
| `$0423` | `$22DC/$08` | Windwalker unlocked |
| `$0428` | `$22DD/$01` | Verminator defeated |
| `$0028` | `$225D/$01` | Camellia call beads |
| `$0424–$0426` | `$22DC/$10,$20,$40` | Gave away Gauge, Wheel, Diamond Eyes |
| `$046B` | `$22E5/$08` | Windwalker landing (set before loading fire pit from overworld) |
| `$0475` | `$22E6/$20` | Storage room light |
| `$04D0` | `$22F2/$01` | In credits |
| `$0064` | `$2264/$10` | Queen's Key (shared reset at `$FC8000`) |
| `$048C` | `$22E9/$10` | Killed robots with no ammo left (separate reset paths) |
| `$043E` | `$22DF/$40` | Ebon Keep throne-room cutscene started: `$D8EFDF` guards the scene, `$D8EFF5` sets before the call to `$D8EBE0`. |
| `$0430` | `$22DE/$01` | Stained-glass hallway encounter cleared: set at `$D98221`; consumed by `$D98346` and exit checks `$D98000/$D98010`. |
| `$04BB` | `$22EF/$08` | Tinker balcony transition: `$D986B8` sets before changing to map `$70`; Tinker's room `$D98D60–$D98D6A` clears before the follow-up. |
| `$0472` | `$22E6/$04` | Reactor hazards disabled: switch toggles at `$DBBAC0/$DBBACB`; set bit bypasses the damage paths at `$DBBA72/$DBBA87`. |
| `$0473` | `$22E6/$08` | Omnitopia control codes initialized: `$DB9C9E` guards six random digit writes, `$DB9CD4` marks completion. |
| `$0474` | `$22E6/$10` | Alarm room activated: first matched code sets at `$DB8364` before transferring to map `$00`; alarm script also sets at `$DB923B`. |
| `$0476` | `$22E6/$40` | Greenhouse light: `$DB8754/$DB8765` set/clear with the storage light, and `$DB85EA–$DB85F4` sets display state `$2437 = 6` when lit. |
| `$0477` | `$22E6/$80` | Secret boss room cleared: `$DB8908` skips the boss spawns when set; `$DB8C4E` sets before victory healing. |
| `$0488` | `$22E9/$01` | Titanium Vest claimed: one-time Boy reward at `$DB92AD–$DB92CB`. |
| `$0489` | `$22E9/$02` | Old Reliable claimed: guard/set at `$DBBC52–$DBBC58`, then prize `$0417` at `$DBBC62`. |
| `$04A5` | `$22EC/$20` | Cutscene follow-up pending: shared by scripted arrivals and their follow-up sequences, not a Professor's Lab-exclusive flag. |
| `$04B0` | `$22EE/$01` | Save restore pending: native save-data restore sets it; map-entry scripts consume it. |
| `$04CE` | `$22F1/$40` | Outro active: set as the finale enters the outro, cleared at the transition into credits. |
| `$04CF` | `$22F1/$80` | Lab cinematic alternate path: selects the alternate entry/setup and shorter Lab cinematic branch. |

#### Cutscene and save-restore flags

The upstream flag map leaves the first two flags uncertain. Cross-checking native event scripts and the CPU restore routine distinguishes their roles. The labels for `$04A5` and `$04CF` intentionally describe observed branch selection rather than assert a complete story-state machine.

- **Cutscene follow-up pending (`$04A5`).** Set at `$D2F02B` before the mansion exterior → Lab transfer and during the Fire Eyes call-bead scene at `$D4DA76`. Also set at `$D8E628` just before the Ebon Keep transfer to map `$0D`, and at `$D9E417` during the Vigor victory script (later transfers to map `$4D`). The Fire Eyes follow-up at `$D4D04B` calls `$D4C89F`, which clears it at `$D4C8A4`. Nobilia North of Market `$D5CB6F–$D5CB76` stops the party, clears it and runs a scripted walk/dialogue; Ebon Keep Hall `$D8E85B–$D8E865` clears it before calling the follow-up. In the Lab, `$DBDDB4` selects the intro sequence, `$DBC44C` selects the intro weapon-gourd interaction, and `$DBC715` clears it. Exact persistence between all scenes remains a runtime QA question.
- **Save restore pending (`$04B0`).** This is not restricted to cinematics. Native loading code at `$CDB4FA` selects the SRAM bank `$30` and the active save-slot index at `$0B3B`; the routine uses the slot directory at `$C4599A`. At `$CDB705–$CDB733` DMA channel 1 copies `$0092` bytes from slot base + `$01F7` into WRAM `$7E2258` (native flag region). After the remaining restore transfers, `$CDB7CA–$CDB7D5` performs a 16-bit OR with `$0001` at `$7E22EE` and returns. It preserves other bits in both bytes. Village hut entry at `$D4E295–$D4E2A9` checks and clears the flag, then positions the Boy and Dog; Lab entry at `$DBDD7E–$DBDDAE` similarly clears and positions them. Nobilia `$D5CFEE–$D5D011` uses a separate post-load presentation and clears before returning. Native routine `$CCCEEF–$CCCEF7` also masks the bit off. See the [SNES DMA register reference](https://snes.nesdev.org/wiki/DMA_registers) for the CPU transfer registers.
- **Outro active (`$04CE`).** The final sequence sets it at `$DBB4E6` before changing to map `$59`. Lab map entry `$DBDCDC` tests it before selecting the outro setup; `$D2D0DC` clears it immediately before setting `$04D0` (in credits) at `$D2D0E0`.
- **Lab cinematic alternate path (`$04CF`).** Set at `$D2E428` immediately before the 1965 Podunk → Lab transfer, and at `$DBD836` before the Lab → 1995 Podunk transfer. In the Lab's outro branch, `$DBDCE6` skips the longer initial setup when set; `$DBD074` jumps directly to `$DBD840`, whose short sequence transfers to the 1995 mansion exterior at `$DBD88C`. Do not conflate this selector with the separate outro-active bit or assume its full lifecycle is known.

Both timeline initializer bodies clear these four flags in their original order, followed by the credits bit. The ROM-backed checks anchor the native setters, branches and SRAM transfer; they do not change or re-test the cinematics in an emulator.

#### Timeline RAM fields and landing sites

The [timeline initializer](../baserom/events/timeline.ts) sets/clears the following native state. The clean-ROM script addresses give reproducible producers and consumers; see the upstream [flag and variable encoding](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L731-L769), [word/byte stores](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1406-L1415) and [map labels](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L112-L203).

| WRAM | Meaning and evidence |
| --- | --- |
| `$2355` (byte) | Windwalker scene mode. Tinker's room writes 1 at `$D98C9F` and ordinary fire-pit branches test it; outro writes 2 at `$D7C595/$D7CBE6/$DACCC7`. Ebon Keep `$DACFFF/$DAD029` select distinct placement/animation paths. |
| `$2356` (byte) | Tinker / rocket sequence stage. Native stores 1 at `$D986C4`, 2 at `$DAC93F`, 3 at `$D98D8F/$D989A4` after the three-part check, and 4 at `$DAD0D2` on the Ebon Keep fire-pit transition. Do not infer a complete stage machine from those stores alone. |
| `$237D` (word) | Selected landing destination / fire-pit site. `$D2DB75` is the native Windwalker landing script and branches on it to select the landing scene and Dog form. |
| `$237B` (word) | Last recognized/parked Windwalker site. The native common landing path `$D2DC2B` copies `$237D` here; fire-pit entry scripts use it to decide whether to load the parked aircraft. Native `$D2DE51` writes `$FFFF` while selecting site 4 in `$237D`. |
| `$22F8–$22F9` (word) | Omnitopia scene flags: both bytes are cleared together. Individual bits are read/written in hatch transitions (`$DB9F93–$DB9F9E`), control-room state (`$DB8368–$DB838E`) and additional control outcomes (`$DB84CB–$DB8506`). This is not a single numeric counter. |
| `$236D/$236F/$2371` | Three digits of the alarm-room control code. Native `$DB9CA4–$DB9CBB` generates values 1–3; `$DB8345` compares input against all three before setting `$0474` and changing map to the alarm room. |
| `$2373/$2375/$2377` | Three digits of the second control code, generated immediately after the first (`$DB9CBC–$DB9CD3`) and tested by `$DB8393`. The exact visible second action is not named here. |

| Site | Native destination | Evidence |
| --- | --- | --- |
| 0 | Prehistoria east | East jungle exit `$D3AF92`; shared fire-pit map `$36` |
| 1 | Prehistoria west | West of swamp exit `$D4889B`; shared fire-pit map `$36` |
| 2 | Crustacia fire pit | `$D7C141–$D7C1AB`, map `$04` |
| 3 | Nobilia fire pit | `$D7C600–$D7C662`, map `$3A` |
| 4 | Ebon Keep fire pit | `$DACFE2–$DAD071`, map `$39` |

Both recovered init bodies first write **a word** at `$2356` with value 1. The active `$FD8000` path then writes **a byte** at `$2355` with value 1, preserving stage 1, sets the landing flag and assigns both site words to Ebon Keep (4). The alternate `$FC801E` writes **a word** at `$2355` with value 0, which overwrites the adjacent stage byte, clears the landing flag and sets the two site words to `$FFFF`. These differences are intentional byte preservation; whether any gameplay state should change is deferred, as is the separate NG+ discrepancy at `$048C`. The [ROM-backed tests](../test/windwalker-timeline.test.ts) anchor the named fields and native producer instructions.

### Shops and save points

| Edit | Evidence and addresses |
| --- | --- |
| [Bead shop](../baserom/events/bead-shop.ts) | `$D6846B → $FB801F`. The same price drives the [funds check](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2168-L2182) and [deduction](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2036-L2046). The quantity drives both the capacity test and the award at `$2519`. Five beads at 75 Jewels fit when the existing count is 94 or lower. Update [display $0DF5](../baserom/dialogue/bank-F4.ts) if changing the offer. The nearby FB text is a separate copy. |
| [Save prompts](../baserom/events/save-points.ts) | The shared prompt stores a [dialogue response](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L850-L860) at `$2258 + $02FB`. Response zero calls global script `$4F`. Change a speaker's display ID at its call site. Preserve the surrounding closing instructions, which differ by scene. |
| Rest at `$F69200` | The rest response uses offset `$02F9`. Declining goes to `$F692A9` for the save offer. Accepting runs the movement sequence and two [heals](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2204-L2220) of 999. Temporary bit 1 gates several Dog animations. The [frame delays](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2469-L2478) use one or two operand bytes. |

### Native SRAM save slots

The save menu scripts are separate from the native cartridge RAM writer. [US SRAM layout](../src/sram.ts) records the slot directory, transfers, actor operands, checksum and selected fields; [read-only inspector](../src/inspect-save.ts) accepts a raw 8 KiB US SRAM file. This section cross-checks and extends the [Secret of Evermore SRAM Format guide by John David Ratliff (emuWorks)](https://wiki.superfamicom.org/secret-of-evermore-sram-format), including the checksum originally documented by phonymike. The [inventory and progression mapping](#saved-inventory-and-progression) below cross-checks its individual fields against US code and corrects several offset/width ambiguities. See also [SNES memory mapping](https://snes.nesdev.org/wiki/HiROM), [DMA registers](https://snes.nesdev.org/wiki/DMA_registers) and [WRAM data-port registers](https://snes.nesdev.org/wiki/MMIO_registers).

#### Slot addresses and validity

The clean US header byte at `$C0FFD8` is 3, indicating 8 KiB SRAM. The native routines use the bank-`$30` SRAM window starting at `$306000`; file offsets in a raw, unheadered SRAM dump are relative to that address, **not** the ROM file mapping. Slot selectors are even byte offsets into the four-word directory at `$C4599A`. The last selected slot is stored as a selector in byte `$306001` and loaded into `$0B3B` by `$C08B6C–$C08B73`. Byte 0 is separate from the slot records.

| Slot | Selector | CPU SRAM address | Raw file offset |
| --- | --- | --- | --- |
| 1 | `$00` | `$306002` | `$002` |
| 2 | `$02` | `$306333` | `$333` |
| 3 | `$04` | `$306664` | `$664` |
| 4 | `$06` | `$306995` | `$995` |

Each slot is `$331` bytes (817); the four slots occupy raw offsets `$002–$CC5`, inclusive. Do not infer that the remaining SRAM is free for expansion. The first two bytes of each slot are its checksum; the payload is exactly `$32F` bytes. Native validation at `$CDC905–$CDC952` walks the four slots in `$331`-byte steps, computes each checksum and sets corresponding bits 0–3 of the validity mask at `$0B39` when the stored word agrees. The load UI tests that mask at `$CDCE11–$CDCE1A`. An invalid checksum means unavailable to the native menu, not necessarily uninitialized SRAM.

#### Save and restore entry paths

1. Global event `$4F` begins at `$D2C7D0`, uses the word `$2449` to select a location-label display ID (for example 0 selects `$02F4`, 1 selects `$02F7`), and executes opcode `$8C`. See the [VM save-menu decoder](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2155-L2165).
2. The native opcode handler `$CCE39A` reads the display operand at `$CCE3B8`, resolves it through `$CCCD33`, then invokes the slot-selection UI at `$CDD303`. Confirming a save reaches `$CDD411–$CDD432`: it records the selected slot, marks it valid, gets the SRAM base and calls `$CDB1D2`.
3. The native writer copies the location label, names, explicit actor fields and remaining DMA regions. At `$CDB467–$CDB475` it computes the checksum over payload starting at slot + 2 and stores the result at slot + 0.
4. Loading from the title screen confirms a valid slot and reaches `$C08C6C → $CDB492`; the native restore at `$CDB4FA–$CDB7D5` copies saved data back and sets [save restore pending](#cutscene-and-save-restore-flags). At `$CDB4E1–$CDB4EF`, the saved Dog form and equipped weapon are copied into script-facing variables `$2443/$2441` before gameplay resumes.

The display label does not determine the map to load. It is a NUL-terminated string copied by `$C0B149` into slot + `$002`, and the native slot menu reads it from there (`$CDD1E8–$CDD1F1`). The actual **saved map ID is the word at slot + `$111`**, in the DMA block for `$0ABA–$0B1E`: `$0ADB` is populated by the native map-change opcode at `$CCDB99` and indexes the native map directory at `$D08F63–$D08F6C`. This resolves the missing save-location field noted in the upstream SRAM guide. The exact respawn coordinates are selected separately by the relevant map-entry scripts and are not inferred from the label or map ID alone.

#### Slot payload to WRAM

The following two string destinations use a NUL-terminated copy instead of a fixed-length transfer: Boy name at slot + `$026` ↔ `$7E2210` and Dog name at + `$04A` ↔ `$7E2234`. Together with the label, each starts `$24` bytes after the preceding string. The [upstream name notes](https://wiki.superfamicom.org/secret-of-evermore-sram-format#names) describe the shorter supported name length and character encodings; the inspector reads at most the label allocation or the documented `$22`-byte name extent, not an arbitrary text pointer.

Actor records occupy slot + `$06E–$0EF`. The writer at `$CDB21F–$CDB322` and restore at `$CDB543–$CDB646` copy 42 explicit words (including overlapping word pairs for each 24-bit experience counter). Two twelve-word loops cover the arrays beginning at slot + `$070/$0B1` and WRAM `$7E4ECF/$7E4F7D`. See [savedActorWords and savedActorArrays](../src/sram.ts) for the full address pairs rather than assigning an unverified stat name to each word.

| Field | Boy slot offset / RAM | Dog slot offset / RAM |
| --- | --- | --- |
| Current HP | `$06E / $7E4EB3` | `$0AF / $7E4F61` |
| Maximum HP | `$08E / $0A35` | `$0CF / $0A7F` |
| Experience (24-bit) | `$09A / $0A49` | `$0DB / $0A93` |
| Level | `$09D / $0A50` | `$0DE / $0A9A` |

**Addressing caveat:** the writer and restore both set DB to `$30` with `PEA $3030; PLB; PLB`. Low absolute RAM addresses are WRAM mirrors, and long `$7E4Fxx` operands explicitly access WRAM. But certain absolute `$4Fxx` operands (for example `$CDB277–$CDB29E` / `$CDB59B–$CDB5C2`, and `$CDB2F9–$CDB322` / `$CDB61D–$CDB646`) are actually in bank `$30`, outside its low WRAM mirror. The mapping preserves them as `$304Fxx`, not `$7E4Fxx`. Verify actual bus reads/writes and whether these fields are subsequently reconstructed before interpreting their purpose or changing the routine.

All remaining payload bytes from + `$0F0` through + `$330` are covered by six channel-1 DMA transfers. For saving, `$4310 = $80` transfers from the WRAM port to SRAM; loading uses `$00` to reverse direction. Both configure `$4311 = $80` (WRAM data port `$2180`) and SRAM bank `$30`.

| Slot range (inclusive) | Bytes | WRAM range | Save / restore transfer | Contents |
| --- | ---: | --- | --- | --- |
| `$0F0–$154` | `$65` | `$0ABA–$0B1E` | `$CDB341 / $CDB6A1` | Equipped weapon, money, current map, weapon progression and adjacent state |
| `$155–$1F6` | `$A2` | `$2F52–$2FF3` | `$CDB372 / $CDB6D5` | Alchemy progress, levels and per-ingredient use counters |
| `$1F7–$288` | `$92` | `$2258–$22E9` | `$CDB3A3 / $CDB705` | Persistent event flags |
| `$289–$2E4` | `$5C` | `$22FF–$235A` | `$CDB3D4 / $CDB736` | Ingredients, inventory and additional state |
| `$2E5–$310` | `$2C` | `$2361–$238C` | `$CDB405 / $CDB767` | Dog form and persistent scene state |
| `$311–$330` | `$20` | `$2513–$2532` | `$CDB436 / $CDB798` | Market timer state and thirteen trade-good words |

The first transfer addresses low WRAM via bank `$00`; the other five use bank `$7E`. These are the exact copied ranges, not claims that every byte has an identified purpose. The [alchemy progression mapping](#alchemy-families) names `$2F52/$2F98`, and the [timeline mapping](#timeline-ram-fields-and-landing-sites) identifies several scene words in the saved ranges. The upstream SRAM format guide identifies currency values at slot + `$0FC/$0FF/$102/$105` (24-bit each), and the native restore maps those to `$0AC6/$0AC9/$0ACC/$0ACF`.

**Persistence boundary:** flag IDs `$0000–$048F` map into the saved range (`$2258–$22E9`). The next `$15` WRAM bytes (`$22EA–$22FE`) are skipped by the DMA writer and restore. Thus the four newly named timeline flags (`$04A5/$04B0/$04CE/$04CF`), credits bit `$04D0` and pickup-success bit `$0490` are not persisted by those transfers; the flag `$048C` (used by the NG+ reset paths) is in the saved region. The native restore explicitly sets `$04B0` outside the saved region. Do not assume that state in the gap is retained across saves or is unused by gameplay.

#### Saved inventory and progression

These fields are part of the six existing DMA transfers, not additional save routines. Slot offsets are relative to the start of **one** slot, including its checksum. [savedFields](../src/sram.ts) and the inventory descriptors preserve the actual widths and reuse the hack's existing weapon, formula, ingredient and trade-good IDs.

| Field | Slot offset / size | WRAM |
| --- | --- | --- |
| Dog collar, Boy body armor, helmet, armwear | `$0F4/$0F6/$0F8/$0FA`, four words | `$0ABE/$0AC0/$0AC2/$0AC4` |
| Equipped alchemy selection slots | `$108–$110`, nine bytes | `$0AD2–$0ADA` |
| Weapon attack skill | `$113 + weapon ID`, word | `$0ADD + weapon ID` |
| Dog attack skill | `$13D`, word | `$0B07` |
| Formula progress / level | `$155/$19B + formula ID`, words | `$2F52/$2F98 + formula ID` |
| Ingredient-use counters | `$1E1–$1F6`, 22 bytes | `$2FDE–$2FF3` |
| Learned formula flags | `$1F7–$1FB`, first 35 bits | `$2258–$225C` |
| Weapon ownership flags | `$279–$27A`, bits 1–13 of word | `$22DA/$22DB` |
| Ingredients | `$289–$29E`, 22 bytes | `$22FF–$2314` |
| Consumables | `$29F–$2A6`, eight bytes | `$2315–$231C` |
| Armor inventory | `$2A7–$2CE`, 40 bytes | `$231D–$2344` |
| Bazooka ammunition | `$2CF–$2D1`, three bytes | `$2345–$2347` |
| Market timer start / derived time stage | `$311/$313`, words | `$2513/$2515` |
| Trade goods, including exhibition ticket | `$315–$32E`, 13 words | `$2517–$2530` |

**Equipment and attack levels.** The four equipped armor words are bank-C4 **record offsets**, not shop IDs, inventory indices or quantity bytes; the native defense consumers at `$CF84B7/$CF84C1/$CF84CB/$CF8643` read the pointed-to records. See [armor record words](#armor-record-words). Weapon IDs increment by two; ownership bit index is ID / 2, e.g. Bone Crusher bit 1. The status and weapon menus read the flag word at `$CD8C37/$CE8CA6`. The 12 melee weapon records use packed skill words: low byte is raw progress, high byte is attack level. The Dog's skill uses the same format. Native `$CF8051–$CF807D` initializes the Dog and weapon skill words through ID $18 to `$0100`. `$CF973E–$CF9763` skips the $1A weapon ID and stops ordinary progression at `$0300`; below `$0200` the native increment is four, otherwise two. The Dog path at `$CF97C0–$CF97D5` increments by two. Status formatters at `$CD8C7D–$CD8C97` and `$CDAE12–$CDAE2C` compute the visible percentage as `floor(rawProgress × 100 / 256)`. Casual Run modifies award frequency elsewhere; the stored format is retained.

The older SRAM reference lists overlapping offsets for Lance/Laser Lance. The native index establishes Lance at slot +$129/$12A and Laser Lance at +$12B/$12C (progress/level respectively). The inspector reports ownership for the Bazooka but no inferred skill entry for its ammunition variants. The neighboring $0ABC word, other weapon-region bytes and actor stat words remain unclassified.

**Alchemy.** The native selector at `$D1CC15–$D1CC24` fills nine equipped entries with $FF, and `$D1CC90–$D1CCAA` inserts a formula offset into the first free entry scanning from index 8. `$D1CCAB–$D1CCC2` removes an entry and shifts the preceding ones. `$D1CC25–$D1CC58` checks the learned bit indexed by formula number, while `$D1CC59–$D1CC8F` scans exactly 35 learned bits and returns the corresponding even formula ID. `$D1CD45–$D1CD5B` reads the level word and adds the level-specific tick to the progress word, and `$D1CD8D–$D1CDC9` handles the native level-up/reset. The [Casual Run shared award](#alchemy-families) retains these two word arrays. The previously unidentified reserved formula ID $28 has a native name pointer at `$C45D31 → $C46892`, identifying it as Laser, consistent with the [older guide's unused formula entry](https://wiki.superfamicom.org/secret-of-evermore-sram-format#alchemy-inventory). Preserve the slot and family tag, without assuming it is obtainable.

The final 22 bytes of this DMA region are **ingredient-use counters**, not formula levels or recipe ownership. At `$D1CDD1–$D1CE2B`, the native cast loads the two ingredient indices and quantities from the four-byte recipe at `$C4601F + 2 × formulaID`; for each index it adds consumed quantity to `$2FDE + index` in 8-bit mode and subtracts it from `$22FF + index`. The counter can wrap at 256; it is not necessarily a lifetime total and other paths, such as the direct decrement at `$D1CE91–$D1CE9E`, do not update it. The inspector exposes raw counters. The family toggle `$253D` is outside the saved ranges, so it is not directly persisted by these native transfers.

**Inventory quantities.** The native prize VM uses byte writes for the ingredient, consumable and armor regions. All 22 ingredient branches beginning at `$D2A76E` were checked against the native ingredient shop directory at `$C45B10 + 2 × inventoryIndex`, whose menu records store their inventory index at +6; the quantity display reads `$22FF + index` at `$CEA923`. Most ingredient prize IDs map directly by subtracting $0200, but the following two are reversed:

| Ingredient | Prize ID | Inventory index | WRAM | Slot byte |
| --- | --- | --- | --- | --- |
| Mushroom | $0206 | 5 | $2304 | $28E |
| Mud Pepper | $0205 | 6 | $2305 | $28F |

`$D2AA5D` tests the Mushroom prize and writes $2304; `$D2AA2F` tests Mud Pepper and writes $2305 (the latter is the native special pickup branch patched in [pickups.ts](../baserom/events/pickups.ts)). This explains why a lookup by prize ID alone would report the two quantities incorrectly.

The eight consumable branches at `$D2A5E1–$D2A753` check IDs $0800–$0807 and write $2315 + (ID−$0800). The armor branches at `$D2AB92–$D2B104` check IDs $0401–$0428 and write $231D + (ID−$0401); the native $0424 branch is repeated, without adding an extra inventory slot. The native ammunition selection at `$CE9A3B–$CE9A73` tests all three byte quantities, and `$D08326–$D08338` decrements the chosen byte; names are associated with weapon records $1A/$1C/$1E. See [native prize IDs](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L656-L737) for name/index conventions.

**Market data.** The native [market script](https://github.com/black-sliver/SoEScriptDumper/tree/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2) stores the low game-timer word to $2513 at `$D6B6C2`. A separate script at `$D2CC6C` compares elapsed time against thresholds and writes stages to $2515. These are saved timing values, not item counts; the UI's exact time reconstruction after loading still needs runtime verification.

The 13 trade-good counters are **16-bit**, at `$2517 + 2 × index` (slot + `$315 + 2 × index`). The native menu reader `$CCBECB` reads words and increments twice at `$CCBEF8–$CCBEF9`; `$CCC423–$CCC431` sums the same thirteen words. The script at `$D6AA0E` deducts a word from $251F, and `$D8C0FA` increments the ticket word at $252F. Therefore Beads are at slot +$317, not +$316 as listed in the older guide; the last ticket starts at +$32D, not +$321. The [Casual Run drops](../baserom/combat/loot.ts) write the low bytes of the 12 awarded goods, but the native market operates on full words. Preserve the two-byte stride even when the legitimate quantity is limited to 99. The ticket is not included in the custom enemy loot prize namespace. The trailing $2531–$2532 word has not been assigned a meaning.

The [ROM-backed tests](../test/sram.test.ts) check all 22 ingredient, 8 consumable and 40 armor prize branches, the duplicate armor case, ingredient menu record indices, native skill/recipe code and the market stride. Synthetic checksum-valid slots distinguish the two ingredient indices, the full formula/market widths, ownership bits and empty equipped entries. This is still a static map; it does not establish what happens to unclassified actor fields or event flags during an actual save/load transition.

#### US checksum and read-only inspection

The actual `$CDB478–$CDB491` CPU loop seeds the accumulator with `$043F`. It adds the first payload byte to the low accumulator byte, discarding addition carry. For each remaining byte it shifts the entire 16-bit accumulator left, then adds the byte and the shift's carry to only the low eight bits. The carry from this byte addition is not propagated to the high byte. The final accumulator word is the checksum. Both save and validation invoke the same routine with Y = `$032F`.

The [TypeScript implementation](../src/sram.ts) follows the US native instructions directly, including the final payload byte. [Tests](../test/sram.test.ts) compare it against a small interpreter executing the checksum loop from the user-supplied clean ROM, test all six bidirectional transfers and the slot directory, and exercise checksum-valid and invalid synthetic slots. The inspector does not repair or write save files:

```sh
npm run save:inspect -- "path/to/game.srm"
```

It reports slot checksums and, for matching slots, the label, actual map ID, selected weapon, Dog form, names, HP, levels, experience, currencies, equipped armor record offsets, formula selection/ownership and progress, weapon skill and ownership, ingredient counts/use counters, consumables, armor and ammunition counts, trade-good words and market timing fields. All decoded entries are included, including zero counts; the inspector does not clamp quantities or repair inconsistent values. A matching checksum does not guarantee semantic validity; a non-terminated string is reported as null. No actual emulator-produced SRAM sample has been tested yet. Save states and non-US checksums are out of scope.

## Dialogue

[Text pointer decoding](https://github.com/black-sliver/SoETilesViewer/blob/57ea193df1ad00dbd51341707f3488f42c2c2c15/text.h#L20-L36) and [the dictionary reader](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L550-L626) explain why text and event addresses require separate helpers. A display ID is an offset from `$D1D000`. Bit 23 signals compression. The remaining bits select a lower half-bank. The native viewer has a bank limit, so use the formula when inspecting expansion addresses.

The [dialogue banks](../baserom/dialogue/) pair each converted pointer with its text. For example, display ID `$04EF` at `$D1D4EF` points to `$F80000` in [bank F8](../baserom/dialogue/bank-F8.ts). The compiler reserves a terminator. Shorter messages clear their old tail. Remaining `line` entries have fixed lengths because a complete pointer or independent slot has not been established. Preserve substitutions and pauses until their rendering is confirmed.

### Native compressed price copies

The two Bank C1 edits at `$C105E9` and `$C1062B` belong to native compressed display IDs `$0B46` and `$0B49`, starting at `$C105D4` and `$C105F7`. The original compressed text offers the Amulet of Annihilation for **10,000 Jewels**. The patch replaces its price literal with **500 Jewels**. The native dictionary reader described above interprets `$43` as three literal characters, `$00` as a space, `$C0 $DB` as the dictionary word Jewels, `$8E` as a period followed by the page command and `$0F` as the terminator. The legacy patch leaves the middle ASCII zero inherited from the original literal.

The active IDs are redirected to `$F70F6F/$F70FAD` in [bank F7](../baserom/dialogue/bank-F7.ts). The original compressed copies still belong to the byte-identical patch and are maintained with [nativeAmuletOffers](../baserom/dialogue/native-offers.ts). Both display variants, the native copies, the check at `$D5C0D9` and deduction at `$D5C0F7` use the same [price constant](../baserom/events/prices.ts). The native copy encoder supports three-digit prices only; widening the amount requires reviewing compressed capacity and the relocated message slots.

### Windows

[Window definitions](../baserom/dialogue/windows.ts) combine the global presets, custom styles and local message scripts. The [native window operands](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1775-L1794) include slot, X, Y, width and height. Casual Run repurposes X values `$84–$98`. At `$CCD8EF`, the [window handler](../baserom/dialogue/window-handler.ts) checks for the borderless `$98` style before replacing the selector with an X position. At `$F7EA00`, subtracting `$84` and multiplying by eight selects a row at `$F7EB00`. The handler loads X, background tile pattern and frame selector from offsets 0, 2 and 4, then calls `$8CAC16`. The native frame selector chooses both palette and tile resources, not just a palette number.

The [global pointer base](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2818-L2820) is `$D2990B`. The 23 entries for script IDs `$02–$18` point to ten-byte scripts beginning at `$F7E900`. Their packed targets retain the bank bit for the canonical address. For example, `00 E9 32` decodes relative to `$928000` to give `$F7E900`. The separate [retired F7 class table](#retired-dialogue-dispatcher) is outside this lookup path.

### Native window record and close path

The US ROM's script dispatch table at `$CCE8BD` contains 16-bit bank-CC entry points indexed by opcode × 2. Opcodes `$44–$47` enter `$CCD890`; `$50/$51/$52` display text at `$CCD9FD/$CCDA0A/$CCD99E`; `$54/$55` close at `$CCD97C/$CCD988`. The selected slot is decoded at `$CCD967` as `$034D + slot × $2C`; the second slot begins at `$0379`. DB is set to `$80` by these handlers (low WRAM mirror).

[Named window fields](../baserom/dialogue/window-record.ts) are 16-bit words at the following offsets from the selected record. The native constructor consumes one-byte geometry operands and widens them; positions and dimensions below are in tile units.

| Offset | Slot 0 address | Role / evidence |
| --- | --- | --- |
| `+$0A / +$0C` | `$0357 / $0359` | Text cursor margins; the borderless constructor zeros both, and `$CCACAA–$CCACBF` derives the text width and starting cursor from them. |
| `+$14 / +$16` | `$0361 / $0363` | Y and X, stored at `$CCD8B0 / $CCD8A6`. |
| `+$1C / +$1E` | `$0369 / $036B` | Width and height, stored at `$CCD8BA/$CCD8C4`. |
| `+$20` | `$036D` | Pixel height (height × 8, `$CCD8C7–$CCD8CA`). |
| `+$26` | `$0373` | Background tile pattern word; native framed constructor copies `$0B15`. |
| `+$28` | `$0375` | Additional tile attributes, ORed into a tile word at `$CCACFF`. |
| `+$2A` | `$0377` | Flags: bit 0 selects the borderless path; bit 1 indicates an active container. `$CCACBF–$CCACC5` sets bit 1 when opening, and `$CCAF1C–$CCAF20` clears the flags on full erase. |

The dispatcher passes opcode × 2 in X, and the constructor tests `$008E` (= `$47 × 2`) at `$CCD8D2`. The native `$47` path skips the custom framed hook, sets pattern `$1924` and flag 1, and uses zero margins. Other constructors reach the hook at `$CCD8EF → $F7EBA8`; synthetic X `$98` also returns flag 1. `$F7EA00` resolves synthetic X and updates `$7E0B15` (pattern) and `$7E0B17` (frame resource selector). Native `$CCAC16` looks up frame-specific data at `$8CAC74/$8CAC5E` and uploads it. The old and new bridge both use these fields.

Both close opcodes converge at `$CCD991` (Y = owning slot). The [current close hook](../baserom/dialogue/window-checks.ts) preserves the native two calls, then explicitly invokes the full-container eraser:

1. `$8CADE5` — native clear entry; after synchronization, tests active flag 2 and falls through to `$8CADF6` if set.
2. `$8CC55D` — native clear commit; tests pending state at `$0B2B`, can construct a native notification in slot 0. The original Y is saved/restored around this call.
3. `$8CADF6` — full erase regardless of the active-flag test. Restores the old geometry's BG3 tilemap footprint and clears the slot flags at `$CCAF1D`.

This order and explicit final erase were intentional in the [historical owner-close cleanup](https://github.com/andrewclunn/Secret-of-Evermore-Casual-Run/blob/e9b223d13e588d8f63191d12a7d66d1a0181314f/Build/Secret_of_Evermore_Casual_Run_v1.33.asm#L46280-L46314). Preserve it even if the second erase appears redundant; pending notification behavior still needs runtime QA. The [native window reference](https://github.com/maluramichael/secret-of-evermore-re/blob/40979e22b784d33ab4a0a87e7b8d65129bd7e8d2/docs/text.md#text-windows) provides additional background on tile buffers and formatting.

### Retired dialogue dispatcher

The [Phase 2 QA source before consolidation](https://github.com/andrewclunn/Secret-of-Evermore-Casual-Run/blob/e9b223d13e588d8f63191d12a7d66d1a0181314f/Build/Secret_of_Evermore_Casual_Run_v1.33.asm#L45445-L45534) identifies the old dispatcher and class table at `$F76900–$F7932B`. The original reader began `PHX; TAX; SEP #$20; LDA $F77000,X; REP #$20; AND #$00FF; PLX; RTS`. A was the **encoded TEXT pointer-table operand** (3 × text ordinal), not a character or global helper ID. It selects one of four presentation geometries. Zero meant no class override.

| Stored class | Historical meaning | X, Y, W, H | Native opener / flags | Retained inline / comparison |
| --- | --- | --- | --- | --- |
| 1 | A / lower-right speaker | 10, 10, 20, 8 | `$44 / $00` | `$D29E22 / $F7694B` |
| 2 | B / upper-left speaker | 2, 2, 20, 8 | `$44 / $00` | `$D29E36 / $F7697B` |
| 3 | N-lower narration | 6, 21, 20, 6 | `$47 / $01` | `$D29E18 / $F769AB` |
| 4 | N-center narration | 4, 10, 24, 6 | `$47 / $01` | `$D29E2C / $F769DB` |

The [class layouts](../baserom/dialogue/window-record.ts) now drive both the old inline bodies and comparison code, and the [table](../baserom/expansion/stride-F7.ts) uses the corresponding named values. Do not confuse these with the current helper IDs or speaker themes. Class 2 describes a historical **position**, not a unique person. The old reader also had routines to clear the current slot (`$F7690F`), clear both (`$F7691D`), and test slot-zero geometry against the requested class (`$F76938`); the latter compared the full flags word, not only bit 0.

The [event-owned presentation migration](https://github.com/andrewclunn/Secret-of-Evermore-Casual-Run/blob/e9b223d13e588d8f63191d12a7d66d1a0181314f/Build/Secret_of_Evermore_Casual_Run_v1.33.asm#L46049-L46080) explicitly retired display-time dispatch, restored the three native display prologues and identified the old payload as inert. Current US development ROM checks confirm all three prologues remain native and the exact old reader base pointer is absent. The first 15 bytes of the old dispatcher were later reused for the **live close hook** documented above. The fourth comparison originally had both return paths, but its surviving body ends at `$F76A01` after the last compare; the remainder is zero-filled. The scan found no direct JSL/JML entry to the retained comparison/clear fragments (canonical addresses or ROM mirrors) and the only same-bank JSR in the recovered code is the selector's own fourth-case call. These are static findings; do not infer absolute unreachability of indirect paths or reclaim bytes without emulator watchpoints.

The [retained style bridge tail](../baserom/dialogue/window-fragments.ts) at `$F7EA52–$F7EAA9` is an exact byte match to the trailing portion of the [historical v1.22 marker-aware Theme Batch 1 bridge](https://github.com/andrewclunn/Secret-of-Evermore-Casual-Run/blob/e9b223d13e588d8f63191d12a7d66d1a0181314f/Build/Secret_of_Evermore_Casual_Run_v1.33.asm#L47488-L47501), superseded by the shorter [table-driven bridge](https://github.com/andrewclunn/Secret-of-Evermore-Casual-Run/blob/e9b223d13e588d8f63191d12a7d66d1a0181314f/Build/Secret_of_Evermore_Casual_Run_v1.33.asm#L48015-L48026). Even the leading `$7E` at `$F7EA52` was the last byte of an overwritten long store operand. No direct call to the old tail was found. The preceding bytes at `$F7E9E6–$F7E9FF` have not been matched to a historical entry point. The 43 words immediately after the tail are encoded TEXT operands, all belonging to class 2 (upper-left speaker) in the retired table; the original separate list's producer and consumer are still unknown.

### Choosing a preset for one conversation

[Window call sites](../baserom/dialogue/sites.ts) group addresses by bank and preset. Both helpers take the opcode address. Move a site between presets within the same helper to change only that occurrence. Editing [the preset itself](../baserom/dialogue/windows.ts) changes every caller.

| Site | Encoding |
| --- | --- |
| `select(box.upper, 0xD49C93)` | Keeps the existing [global call](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2376-L2394) at `$D49C93` and writes ID `$03` at `$D49C94`. |
| `replaceInline(box.lower, 0xD48039)` | Replaces a [six-byte box command](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1775-L1799) with `A3 04` and four `4D` no-ops. The next instruction stays at `$D4803F`. |
| [Final scenes](../baserom/dialogue/final-scenes.ts) at `$DBBD5F` | Opens the borderless window, [displays and clears](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1826-L1852) text ID `$21FF` and retains the original padding. |
| [Save points](../baserom/events/save-points.ts) at `$D4E72D` | [Direct call](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1521-L1539) to `$F69600`. Passing `"canonical"` to `call` retains the high bank bit in `00 16 32`. The default mirror encoding gives `00 16 12`. |

## Enemy loot

To change what the Raptors leave behind, edit the row for map `0x5C` in [loot.ts](../baserom/combat/loot.ts). Its four fields are the map ID, currency amount, ingredient name and trade good name. For example, replacing `"water"` with `"wax"` changes the ingredient for this map only. The [map list](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L29-L158) and [ingredient IDs](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L656-L678) supply names for the numeric keys. The build rejects duplicate maps.

**Whether remains appear.** At `$D08567`, [the threshold routine](../baserom/combat/remains.ts) preserves native values other than 8. For 8, it starts at 16 and adds 32 for each qualifying status, up to 112. The caller keeps the low seven bits of the random result and rejects rolls at or above the threshold. This produces thresholds of 16, 48, 80 or 112 out of 128. To check a status, inspect the four words at actor offsets `$46/$4C/$52/$58`. The code masks off bit 15, skips offsets at or above `$98` and checks for a word equal to 2 at `$91AE37 + offset`.

**What the remains contain.** At `$D0857B`, the game calls `$F16000`. The low byte of `$7E0ADB` selects a row from `$F16100`. The 71 eight-byte rows end at the `$FFFF` sentinel at `$F16338`. Map zero is the Omnitopia alarm room. A miss restores the native actor fields from `$0EA2` and `$0EAC`.

| Outcome | Weight | Item source | Quantity source |
| --- | --- | --- | --- |
| Currency | 7 at `$239B` | ID 1 at `$23A1` | Row +2 → `$23A7` |
| Ingredient | 4 at `$239D` | Row +4 → `$23A3` | 2 at `$23A9` |
| Trade good | 2 at `$239F` | Row +6 → `$23A5` | 1 at `$23AB` |

The [prize fields](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L620-L628) hold relative weights. The 7/13 currency share applies after the first roll succeeds.

### Trade goods and pickups

The native inventory loop at `$CCBDA9` reads counters starting at `$7E2517`. At `$CCBDDB` it indexes the name pointers at `$CCBC00` with the same byte offset. Each pointer addresses a string in bank `$C4`. The first twelve names agree with the order of the [award and display scripts](../baserom/events/pickups.ts). Use [the goods table](../baserom/combat/loot.ts) to look up a counter or change a message.

| Entry → target | Behavior in 2.6 |
| --- | --- |
| `$D2A5C6 → $F19000` | Compare prize `$2391` with IDs `$0131–$013C`. Increment only the low counter byte when below 99. Both paths for a matched item set flag `$0490`. |
| `$D2B154 → $F19200` | Use the specific [amulet, rice and spice messages](../baserom/dialogue/bank-FB.ts) or [generic trade notice](../baserom/dialogue/bank-F1.ts) `$001B`. |
| `$D2A461 → $F98000` | Set the extra amount to one only for an ingredient with no existing bonus. Clear it after processing the source object. |
| `$D2A538 → $F98053` | Raise a single ingredient to two. Pass amount minus one as the bonus, then restore bonus zero and amount one. |

**Issue #7 (development fix):** The native success branch at `$D2A46B` skips seven bytes (the failure script and five-byte object state update), joining at `$BD` to restore Boy control. In 2.6 the wrapper at `$F98042` skipped only two bytes, so it always performed the update. Test D restored the seven-byte skip at `$F98043` and manually resolved the repeated sniffing bug while retaining both bonuses. See the [object-state opcode](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp) and [pickup source](../baserom/events/pickups.ts).

See the [pickup variables](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L604-L607), [expression operands](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L731-L769), [comparisons and stack operators](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L801-L841) and [unwindowed text](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1835-L1846). The separate [Diamond Eyes payment](../baserom/events/diamond-eyes.ts) uses a [24-bit currency amount](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2036-L2047). If changing it, also edit display `$121B` in [bank FA](../baserom/dialogue/bank-FA.ts).

## Controls and combat routines

The [CPU encoder](../src/cpu.ts) resolves local branch names within each routine. The second address is the exclusive end. Moving a label updates relative branches. Changing the total length requires checking the next allocation. The [tests](../test/features.test.ts) cover the two controller paths and both Metroplex probes.

| Hook | Implementation and trace |
| --- | --- |
| `$CFCDDD / $CFCF10` | [Ring shortcuts](../baserom/controls/rings.ts) consume Start, X and Y in that order. The input words are `$0104` and `$00FE`. Both call `$F50200`. Dog equipment temporarily changes owner `$05A7` and sets the restore flag at `$32F2`. |
| `$CFCC77 / $F00B00` | [Charge logic](../baserom/controls/charge.ts) checks [Bazooka ID](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L749-L756) `$1A` at `$0ABA`. The cap is `$0400`. Other weapons return to the original paths. |
| `$CFB078 / $CFB08A` | [Metroplex](../baserom/maps/metroplex.ts) checks [map $48](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L146-L154). The routine probes the current position, then one tile ahead on a miss. Each scan adds the map origin and checks the same [trigger layout](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2850-L2871). Watch `$2429` for the active marker `$FFFE` and idle value `$FFFF`. |
| `$D19D0C → $F51100` | [Healing](../baserom/combat/healing.ts) adds eight times the byte from `$C45BA5 + index` to the result from `$80AD62`. The [Moxa Stick flag](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L905-L912) adds half, rounded down. The routine caps the result at 999. For script word `$9446`, the Boy gets the odd point when splitting the total. |
| `$CCCD0C / $CCCD4A` | [Alternate dialogue](../baserom/dialogue/alternate-bank.ts) selects bank F3 for F2 requests when [bit $10 at $22E9](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L1058-L1059) is set. Keep corresponding text at matching offsets in [F2](../baserom/dialogue/bank-F2.ts) and [F3](../baserom/dialogue/bank-F3.ts). |
| `$F5B000–$F5B228` | [Professor scenes](../baserom/events/professor.ts) couple [facing changes](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1985-L2000) with the display IDs in [bank FF](../baserom/dialogue/bank-FF.ts). |

### Disabled native calls

The [disabled call sites](../baserom/engine/native-calls.ts) are four-byte JSLs replaced with four 65816 NOPs. Only these sites are removed, not their target routines.

- `$CCAEB9 → $8CB05F`: a decorative text-window frame overlay, skipped by the native routine when bit 0 of window record `$2A,Y` is set. It writes tile words such as `$2570–$2575` and their flipped variants into scratch WRAM `$7FD71E`. It calculates coordinates immediately outside the window and transfers its four edges through `$808650/$8086B2` into the BG3 tilemap (VRAM word base `$0800`), at `$CCB214–$CCB299`. This establishes the draw operation; it does not mean every window's border is removed. See the [text window research](https://github.com/maluramichael/secret-of-evermore-re/blob/40979e22b784d33ab4a0a87e7b8d65129bd7e8d2/docs/text.md#text-windows) for related window buffers and formatting.

The remaining calls concern the APU. At `$CC8212–$CC8229`, the sender waits for an acknowledgement at `$2142` (with a bounded wait), advances the nonzero counter, writes the Y parameter to `$2140/$2141` and writes the counter and command to `$2142/$2143`. The [audio command protocol](https://github.com/maluramichael/secret-of-evermore-re/blob/40979e22b784d33ab4a0a87e7b8d65129bd7e8d2/docs/audio.md#command-protocol) documents command meanings from Europe. The US audio image has different addresses; its own dispatch at ARAM `$0B7A` jumps through table `$1E3D` indexed by command byte. Command `$30` reaches `$1DA7` and stores the parameter bytes in `$0241/$0242`. Command `$04` reaches `$0CC2` and jumps to the effect-start path at `$0D5C`.

| Suppressed CPU sites | Original command or wrapper | Parameter |
| --- | --- | --- |
| `$CF8AB7/$CF8CB9/$CF8E47` | `$30`, effect preparation | Zero or actor field `$2E` shifted right twice |
| `$CF8AC3` | `$04`, request sound effect | Word `$003D` from `$CC8422` |
| `$CF8CC5/$CF8E53` | `$04`, request sound effect | Word `$0008` from `$CC8426` |
| `$D088E4/$D08912` | `$30`, effect preparation | Animation operands: opcodes `$3F/$40` dispatch to `$D088BC/$D088F3`; first uses complemented shifted Boy field `$7E4EB7`, second uses script word |
| `$CF95BD/$CF96A8` | `$8C82DC` → command `$04` | Effect `$0018`; wrapper stores it in `$0E4F` and sends Y via `$CC831D–$CC8323` |

The original animation handlers still consume their two-byte operands after the disabled calls, and the periodic actor routines still update their counters. The [animation VM reference](https://github.com/maluramichael/secret-of-evermore-re/blob/40979e22b784d33ab4a0a87e7b8d65129bd7e8d2/docs/sprites.md#L85-L125) describes the same engine; verify US handler addresses against the table at `$D08000`. The exact audible event names, scenes and downstream effects of removing these calls remain untested.

### SPC700 envelope bypass

The [audio engine patch](../baserom/engine/audio.ts) is **SPC700 code stored inside the cartridge**, not 65816 code. The boot routine `$CC801F–$CC8033` passes `$81:80DC` to the IPL upload routine at `$CC810E`. That block begins with the two words `$17E0, $0700` (length and destination), then the SPC driver at `$C180E0`. Thus its ARAM addresses translate to ROM as `$C180E0 + (address - $0700)`. See the [audio upload mapping](https://github.com/maluramichael/secret-of-evermore-re/blob/40979e22b784d33ab4a0a87e7b8d65129bd7e8d2/docs/audio.md#upload-scripts). The US header and instruction locations are separately verified in the test.

| Address | Meaning |
| --- | --- |
| ROM `$C183DA` / ARAM `$09FA` | Original `80 A4 F3` executes SPC700 SETC and SBC A,$F3 after selecting a voice ENVX DSP register |
| ARAM `$07C0` | Table of ENVX registers `$08,$18,…,$78` read by the original path |
| ROM `$C183DA` / ARAM `$09FA` (patched) | `2F 51` is an unconditional SPC700 branch; `EA` is an inherited unreachable byte, not an SPC700 NOP |
| ROM `$C1842D` / ARAM `$0A4D` | Resume at the mask operation preceding the voice VOLL/VOLR writes |

The skipped range includes the envelope comparison and adjustment logic. The branch resumes before voice-volume writes, not at a music-selection routine. Refer to the [SPC700 instruction set](https://snes.nesdev.org/wiki/SPC-700_instruction_set) and [voice DSP register map](https://snes.nesdev.org/wiki/APU_register_table/DSP_voice). The audible effect of bypassing the envelope logic and the reason it was originally introduced have not yet been established by an emulator comparison.

## Experience

The two [level curves](../baserom/progression/experience.ts) are mapped from the 2.6 ROM itself. At CPU `$CF80E3` and `$CF816B`, look for `AF D3 8B 8C` and `AF FF 8C 8C`. They read the first nonzero thresholds into the Boy and Dog progression paths. Indexed reads at `$CF833D` and `$CF8522` use `$CC8BD0` and `$CC8CFC`. Each table holds 99 little-endian 24-bit totals, including zero for level 1. The [runtime notes](../Build/Secret_of_Evermore_Casual_Run_v2.6.asm#L55-L63) identify the Dog's next threshold at `$4FCB`.

[Evermizer's alchemy adjustment](https://github.com/black-sliver/evermizer/blob/b0401d9b6576004c8640886719510d39340bed57/main.c#L1908-L1933) identifies the nine bytes at file offset `$045B9C`. For enemy awards, use [Evermizer's record offsets](https://github.com/black-sliver/evermizer/blob/b0401d9b6576004c8640886719510d39340bed57/data.h#L717-L725) and [character record reader](https://github.com/black-sliver/SoETilesViewer/blob/57ea193df1ad00dbd51341707f3488f42c2c2c15/characterdata.h#L61-L100). The native 74-byte records starting at `$CEB678` differ from runtime actor structures and the reflection's private snapshot. Follow [sniff.ts](../baserom/dog/sniff.ts) into [growth.ts](../baserom/dog/growth.ts) for live Dog rewards.

### Characters

[Character edits](../baserom/combat/characters.ts) specify only changed fields. Use the [74-byte record layout](https://github.com/black-sliver/SoETilesViewer/blob/57ea193df1ad00dbd51341707f3488f42c2c2c15/characterdata.h#L123-L148) with base `$CEB678` and the [reward reader](https://github.com/black-sliver/evermizer/blob/b0401d9b6576004c8640886719510d39340bed57/main.c#L1881-L1893). For example, Bad Dawg is record `$33` and its HP field begins at `$CEC545`. Names in comments identify clean-ROM slots. In 2.6, record `$62` points to `$C46F77` (the bytes for “nk” and a terminator) instead of `$C46F7A` (Skelesnail). The incorrect name was reproduced during spell targeting. The development build removes that pointer override at `$CED2CC`, retaining the native pointer and the modified experience and money rewards.

[Stat curves](../baserom/progression/stats.ts) use 16-bit values. `$CF8398` and `$CF857D` double the level to index the Boy and Dog tables. Some native branches add ten bytes to the base for a five-level boost. Keep the 111 entries in each edited native curve. Four 100-entry expansion tables replace lookups for [Thug’s Cloak and Wizard’s Coin](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L905-L916). The operands at `$CF8407/$CF85EC` select magic defense and `$CF8443/$CF8628` select evade. Refer to the [Dog recalculation notes](../Build/Secret_of_Evermore_Casual_Run_v2.6.asm#L4490-L4496) for destination RAM.

### Menu and controller hooks

[Menu options](../baserom/menu/options.ts) constructs the first three entries at `$0814`. The old Control Prefs entry now points to the Equipment label at `$C467CD`. The native tail still makes conditional additions, then appends Targeting. The [2.6 edits](../Build/Secret_of_Evermore_Casual_Run_v2.6.asm#L3410-L3430) set Y to six bytes after skipping two fixed insertions. Changing the label alone does not change the action handler.

The shop and [loot tests](../baserom/events/inventory-limits.ts) now share one inventory limit. With a limit of 9, the shop increments the eight-bit count at `$2315 + X` and compares it with 10. The loot script compares the sum against 9. Keep the two comparisons distinct. The hut checks have their own constant.

[Native controller paths](../baserom/controls/native-input.ts) use the assigned Dog pad at `$FC` and the Boy pad at `$0EC6`. Both [sniff checks](../Build/Secret_of_Evermore_Casual_Run_v2.6.asm#L4954-L5021) use R alone, leaving L for transformation. The two branches immediately following [charge](../baserom/controls/stamina.ts) depend on the flags left by the helper's final BIT. The [reflection hooks](../baserom/engine/hooks.ts) include the padding through the last displaced instruction. Compare the full span when porting.

#### Menu prompt sprites

The [prompt module](../baserom/menu/prompts.ts) now uses literal labels and named button icons. The ten redirected pointer operands still select the same four lists; the original renderer is unchanged.

| List | Label and icon | Header width | Sprite count |
| --- | --- | ---: | ---: |
| `$F51220` | SELECT / A | 47 | 7 |
| `$F51250` | EXIT / B | 38 | 5 |
| `$F51280` | CANCEL / B | 50 | 7 |
| `$F512B0` | EXIT / A | 38 | 5 |

**Reader trace (clean USA ROM).** At `$CD88BD–$CD88D6`, the menu loads the original SELECT list pointer into direct-page `$26/$28`, the OAM attribute base `$38` into `$06`, and screen X/Y into `$02/$04`. It calls `$809033` (canonical `$C09033`); the next prompt tail-calls the same renderer at `$CD88F3`. The renderer loads the count at `$C09039`, uses header bytes +2/+3 as signed X/Y offsets and +4/+5 as width/height for clipping at `$C0905A–$C090EF`, and reads the first record offset at `$C090F8`. The fully visible fast path at `$C092EB` uses the same record layout.

| Offset | Meaning |
| --- | --- |
| Header +0 | Sprite count |
| Header +1 | Offset of the first record (6 for these lists) |
| Header +2/+3 | Signed clipping origin X/Y |
| Header +4/+5 | Clipping width/height |
| Each record +0 | Attribute template; bit 0 selects 16×16 rather than 8×8, tested at `$C09118–$C0911B`. Other bits are not fully mapped. Preserve `$10/$11`. |
| Each record +1/+2 | Signed sprite X/Y relative to caller coordinates |
| Each record +3/+4 | Little-endian **sprite resource ID**, not a final VRAM tile number |

The record loop advances five bytes (`SEP #$31` sets carry, then `ADC #$04` at `$C09109`). At `$C09159` the two-byte resource ID is stored in `$DD`. If the 8×8 sprite is not cached, `$C091B1` calls `$C0A4B5`; at `$C0A4F5–$C0A50F` that reader triples the ID and indexes the three-byte directory at `$D80000`. The equivalent 16×16 path calls `$C096FE` and indexes `$EC0000` at `$C0973B–$C09755`. Both paths build OAM entries at `$7EABDE + index` (see `$C091B6` and `$C09295`). This matches the [SoETilesViewer sprite directory implementation](https://github.com/black-sliver/SoETilesViewer/blob/57ea193df1ad00dbd51341707f3488f42c2c2c15/spriteblock.h#L127-L154) and its [8×8 / 16×16 decoder](https://github.com/black-sliver/SoETilesViewer/blob/57ea193df1ad00dbd51341707f3488f42c2c2c15/spriteblock.h#L74-L123).

The uncompressed 8×8 sprite directory uses offsets from `$D10000`. The resources for letters have been visually identified in the clean dump: A `$0B40`, C `$0B3F`, E `$0B39`, I `$0B43`, L `$0B6C`, N `$0B38`, S `$0B44`, T `$0B41`, X `$0B6F`. The 16×16 directory uses offsets from `$D90000`; the high pointer bit marks compressed data. The verified icon IDs are B `$079A`, A `$079B`, Y `$079C` (resources `$E0421A/$E0428A/$E042FA`). Glyphs are specified in reading order in the TypeScript; they are encoded right-to-left to preserve original sprite draw order. No graphics assets were changed. See the [byte and directory regression tests](../test/engine-data.test.ts).

### Alchemy families

[Alchemy sharing](../baserom/progression/alchemy.ts) stores one tag word per formula at `$C57530 + offset`. The [formula list](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L762-L781) uses even offsets from `$00` through `$44`; the upstream list skips `$28`, whose native name pointer identifies the reserved Laser slot. Keep that slot in the table so Levitate stays at `$2A`. To move a formula to a different family, edit the number beside its name without reordering the rows. Atlas and Barrier both use family 1, which selects tag `$A100` and mask `$01`.

1. `$D1CDC6` calls `$F60000`. A zero input goes to `$C57610`. The nonzero path checks level 9, stores the incoming progress and toggles the family bit at `$253D`.
2. When the bit returns to zero the scan compares all 35 tags. It calls `$C57680` for each match, including the original slot.
3. The award routine reads level at `$2F98 + offset`, progress at `$2F52 + offset` and the tick from `$C45B9C + level`. It skips level 9 and advances the level at 100 points.

[Formula factors](../baserom/combat/formula-power.ts) use the same formula offsets. The [three changed words](../Build/Secret_of_Evermore_Casual_Run_v2.6.asm#L502-L513) at `$C45E6B + offset` are 61 for Crush and 32 for both Double Drain and Drain. At `$D1AE10` and `$D1CD02`, the low byte combines with a level multiplier from `$C45BA5`. The code writes the pair to `$004202`. These are inputs to the calculation, not final damage amounts. At `$D1CD94` the branch for a prospective level of 10 skips the level store and reaches the family hook at `$D1CDC6`.

## Tiles

The [tile source](../baserom/graphics/tiles.ts) stores 16 rows of 16 hexadecimal palette indices per tile. Change one digit to recolor one pixel. The [encoder](../src/tiles.ts) emits an absolute three-byte pointer at `$EE0000 + 3 × ID`, a `$3F` header for 64 uncompressed words and four 8×8 quadrants. Palette colors come from the renderer. See SoETilesViewer's [header decoder](https://github.com/black-sliver/SoETilesViewer/blob/57ea193df1ad00dbd51341707f3488f42c2c2c15/tile.h#L19-L48), [bitplane layout and pointer calculation](https://github.com/black-sliver/SoETilesViewer/blob/57ea193df1ad00dbd51341707f3488f42c2c2c15/tile.h#L181-L207).

| Tile ID | Pointer | Data |
| --- | --- | --- |
| `$16F4` | `$EE44DC` | `$FE4000` |
| `$16CF` | `$EE446D` | `$FE4100` |
| `$16BD` | `$EE4437` | `$FE4200` |

### Portraits and sprites

| Asset | Editable source and storage |
| --- | --- |
| Ready indicator | Edit the 16 rows of [portrait indices](../baserom/graphics/portraits-and-palettes.ts) once. The [normal and ready slots](../Build/Secret_of_Evermore_Casual_Run_v2.6.asm#L59076-L59106) start at `$FCD600` and `$FCD680`. Each contains four raw 8×8 quadrants. The ready version paints transparent pixels next to the original silhouette with index 6. Only horizontal and vertical neighbors count. This adds 51 pixels to the 2.6 portrait. The upload sends 64 bytes each to VRAM word addresses `$6800` and `$6900`. |
| Reflection shades | The [15 source addresses](../baserom/reflection/actors.ts) at `$FC9450` select light, medium and dark shades from the Boy's existing palette. The [slot notes](../Build/Secret_of_Evermore_Casual_Run_v2.6.asm#L57378-L57399) group these by detail. The copy starts after the transparent color. |
| Equipment icon | The [sprite editor data](../baserom/graphics/equipment-icon.ts) uses the same pixel layout with [different compression](https://github.com/black-sliver/SoETilesViewer/blob/57ea193df1ad00dbd51341707f3488f42c2c2c15/spriteblock.h#L82-L106). For each eight words a mask identifies zero words, low bit first. A full icon has eight masks. The [directory](https://github.com/black-sliver/SoETilesViewer/blob/57ea193df1ad00dbd51341707f3488f42c2c2c15/spriteblock.h#L128-L145) at `$EC0000 + 3 × $07DF` contains a compression flag and an offset from `$D90000`. The next sprite starts at `$E059E0`, leaving 80 bytes. [Packing](../src/tiles.ts) rejects a larger result and leaves unused bytes untouched. |

The [engine data tests](../test/engine-data.test.ts) decode the icon, check the ready outline and verify sprite pointers, displaced instructions and the Equipment label against the clean ROM when `SOE_ROM` is set.

## Multiplayer input

Start at the [system hook](../baserom/engine/system.ts) at `$C0847A`. It calls [polling and assignment](../baserom/controls/multiplayer.ts) at `$F00000`. The two sampling calls at `$F00250` and `$F00255` use [button translation](../baserom/controls/buttons.ts). The Boy path handles overlapping Start presses from controller 3 before the shared code calculates button edges. See the [2.6 assembly notes](../Build/Secret_of_Evermore_Casual_Run_v2.6.asm#L14161-L14169).

| Word | Pad 1 | Pad 2 |
| --- | --- | --- |
| Previous held buttons | `$EE` | `$F0` |
| Current held buttons | `$F4` | `$F8` |
| Pressed buttons | `$F6` | `$FA` |
| Boy / Dog masks in `$F2` | `$01` / `$02` | `$04` / `$08` |

The leader bits in `$F2` are `$10` for Boy and `$20` for Dog. For example, `$19` means pad 1 controls Boy, pad 2 controls Dog and Boy leads. The two [unavailability flags](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L896-L897) gate assignment and HUD updates. At `$F000AD`, 2.6 branches straight to the pad 2 check at `$F000E6`. The intervening instructions remain in the build. The inherited [title checks](../Build/Secret_of_Evermore_Casual_Run_v2.6.asm#L14026-L14098) compare each word to itself.

The HUD helper at `$F00900` saves the VRAM address in `$FC` and accepts tile IDs `$3EB` and `$3F9–$3FD`. At `$F00193`, the code reuses `$FC` for a button mask. Boy's held and pressed words go to `$0EC6` and `$0104` before Dog's held and pressed words go to `$FC` and `$FE`. A mode word of `$FFFF` means no pad is assigned. The mode addresses are `$4FCF` for Boy and `$4F21` for Dog.

### Menu input

[Menu readers](../baserom/controls/menu-input.ts) share the same ownership checks. The consume routines clear the requested bits using TRB. The [routing tests](../test/controls.test.ts) execute the read instructions with distinct simulated button words.

| Selector | Read | Consume |
| --- | --- | --- |
| Menu actor at `$05A7` | `$F00939` | `$F009A0` |
| Event actor at `$EC` | `$F00965` | `$F009CF` |
| Combined pads | `$F0097A` | `$F009E5` |
| Script actor at `$4C` | `$F0098B` | `$F00A00` |

The pad 2 read exit jumps to `$F00328`. When `$32F0` is nonzero it reads pad 1 instead. The [ring shortcut handlers](../baserom/controls/rings.ts) at `$F50000/$F50100` clear that word on the enabled-controller path before testing Start, X and Y. Their shared opener at `$F50200` sets the menu owner to Boy (`$05A7 = $4E89`), sets bit 1 at `$05A9` and writes 1 to `$32F0`. The named [shortcut override](../baserom/controls/state.ts) ties these paths together. The consume path still clears pad 2 when the normal routing selects pad 2; test this asymmetry with swapped ownership before changing it. See the [original selector](../Build/Secret_of_Evermore_Casual_Run_v2.6.asm#L14188-L14205).

### Event actor selection

[Actor selection](../baserom/controls/actor-selection.ts) keeps a pending actor at `$EA` and a current actor at `$EC`. Both resolvers fall back to the leader at `$0F42` when their source is zero. The [script dumper](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L469-L485) identifies operand `$52` as the controlled character and `$50` as Boy. The engine shifts the byte left once, so the reader at `$F00640` tests `$A4` and the one at `$F00700` also accepts `$A0`.

The [exception check](../Build/Secret_of_Evermore_Casual_Run_v2.6.asm#L14305-L14332) at `$F00790` forces the leader for six low words of the script cursor at `$82`. The native VM at `$CCD0A6–$CCD0AF` fetches an opcode and advances the cursor before dispatch. Each identified cursor follows opcode [BE (disable Dog)](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2689-L2705). Its handler at `$CCDB20` reaches the patched actor-selection path. The six native step triggers and cursor positions are:

| Scene | Map | Trigger | Entry | Cursor after BE |
| --- | --- | --- | --- | --- |
| Desert of Doom south shuttle | `$1B` | `$03FF` | `$D6EC38` | `$D6EC6C` |
| Desert of Doom north shuttle | `$1B` | `$03FC` | `$D6ED74` | `$D6EDA8` |
| Ebon Keep fire pit | `$39` | `$0840` | `$DAC43F` | `$DAC4F0` |
| Prehistoria fire pits | `$36` | `$0777` | `$D7C7E2` | `$D7C881` |
| Nobilia fire pit | `$3A` | `$0846` | `$D7C220` | `$D7C2C7` |
| Crustacia fire pit | `$04` | `$002A` | `$D7BFE8` | `$D7C08F` |

The first two disable Dog directly in the trigger; the other four do so in shared helpers beginning two bytes before the listed cursor (BC BE). Each helper has two argument-bearing AF calls from its trigger script: `$DAC461/$DAC4A9`, `$D7C7FF/$D7C83E`, `$D7C23D/$D7C280`, and `$D7C005/$D7C048`, respectively. See [argument-bearing calls](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2521-L2549). The named table in [actor-selection.ts](../baserom/controls/actor-selection.ts) generates the original comparison sequence. It still compares only the low word; the runtime bank at `$84` is not checked and possible aliases have not been ruled out.

## Equipment and combat

Start with [equipment.ts](../baserom/combat/equipment.ts) to change a value. All addresses below are US HiROM CPU addresses. The [ROM-backed tests](../test/engine.test.ts) follow the original pointers and compare the names with the editable rows.

| Value | How to locate it |
| --- | --- |
| Weapon power | Add the even [weapon ID](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L743-L757) to `$C43874`. The word there gives a bank `$C4` offset. Bone Crusher (`$02`) starts at `$C438E6`. The next eleven records follow at 36-byte intervals. Power is at +0 and the name pointer at +2. |
| Cryo-Blast | The Bazooka path at `$CF8465` uses `$C4388E` plus the ammunition index. Index 4 points to `$C43ADE`. |
| Helmets and arm guards | The edited rows start at `$C43B8E` and `$C43C06`. Both words at +0 and +2 change together. The name pointer at +4 and the rest of each ten-byte record stay intact. Compare the [inventory IDs](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L693-L716). The first is used for effective defense and the second for the equipment comparison display; see [armor record words](#armor-record-words). |
| Charms | [Bonuses](../baserom/combat/bonuses.ts) use [inventory flags](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L896-L912). Armor Polish adds one eighth, Moxa Stick adds half and Silver Sheath adds one quarter of weapon power when the word at `$C459DC + X` is zero. The shifts discard fractions. |

[Weapon experience](../baserom/progression/weapon-experience.ts) saves the equipped ID, temporarily equips each member of the selected family when a group award applies, then restores the ID. The [original routine](../Build/Secret_of_Evermore_Casual_Run_v2.6.asm#L524-L612) shares its exit across several branches. Keep the zero flag from the Bazooka comparison through the second equality check.

### Armor record words

- **+0: equipped defense contribution.** Boy's body armor, helmet and armwear record offsets are at `$0AC0/$0AC2/$0AC4`. The native routine at `$CF84B4–$CF84F0` sums their +0 words (at `$CF84BD/$CF84C7/$CF84D1`), optionally applies the Armor Polish bonus, and adds the result to `$0A41`. Dog's corresponding routine at `$CF8640–$CF8668` reads the +0 word using `$0ABE` and adds to `$0A8B`.
- **+2: equipment comparison display.** At `$CEA66B` the equipment menu reads +2 from the currently equipped record; at `$CEA693–$CEA698` it resolves the proposed armor from `$C43894` and reads its +2 word. Both values are sent to the number formatter `$80B21F`, separated by glyph `$005E`, and drawn at the same menu position. This establishes a separate display value, not a distinct physical/magical defense stat.

[Equipment source](../baserom/combat/equipment.ts) deliberately assigns the same defense value to both words, retaining the 2.6 balance and comparison display. These are confirmed consumers; other indirect uses of the record fields are not excluded.

### Charge and action selection

[Running](../baserom/controls/running.ts) calls the [charge routines](../baserom/controls/stamina.ts) at `$F00B00` and `$F00B40`. The jump at `$D082B2` bypasses the following 34 bytes. Editing those bytes alone will not change that path. Compare the [2.6 assembly](../Build/Secret_of_Evermore_Casual_Run_v2.6.asm#L14402-L14512).

| Actor | Gauge | Maximum | Rate | Input | Final button test |
| --- | --- | --- | --- | --- | --- |
| Boy | `$4EB7` | `$0A52` | `$0A54` | `$0EC6` | `$0104` |
| Dog | `$4F65` | `$0A9C` | `$0A9E` | `$00FC` | `$00FE` |

At `$D082E0`, [weapon actions](../baserom/combat/weapon-actions.ts) select record offsets `$38`, `$3A`, `$3C` or `$3E` at thresholds `$400`, `$800` and `$C00`. Damage scaling at `$C574F0` also tests `$200`. Preserve the carry input to subtraction when porting.

### Player 3 record reads

The [reader table](../baserom/reflection/record-reads.ts) pairs each caller with an 18-byte routine, an operation and a field. For X equal to `$7E00` it reads the copy at `$307E00 + field`. Otherwise it uses `$8E0000 + X + field`. Both paths restore processor flags before the operation so arithmetic receives the original carry. See the [2.6 wrappers](../Build/Secret_of_Evermore_Casual_Run_v2.6.asm#L57475-L57510) and [character fields](https://github.com/black-sliver/SoETilesViewer/blob/57ea193df1ad00dbd51341707f3488f42c2c2c15/characterdata.h#L123-L148).

For a port, compare 56 callers to the indexed instructions in the clean ROM. Locate the other three through action selection. The calls at `$D082FE`, `$D08304` and `$D0830A` occupy new positions in 2.6.

## Windwalker world-map graphics

### Withdrawn DSP-1 flight experiment

**Historical/inactive: do not reconnect.** Casual Run v1.27 added DSP-1 perspective calculations and half-rate yaw. v1.28 repaired the native minimap graphics independently. Full-game QA then found reproducible post-flight Ring/menu graphics corruption when the experimental raster path ran, even with native yaw restored. v1.29 rolled back both flight changes and the DSP cartridge declaration; the minimap repair remained. The [original experiment report](https://github.com/andrewclunn/Secret-of-Evermore-Casual-Run/blob/e9b223d13e588d8f63191d12a7d66d1a0181314f/Documentation/README_DSP1_EXPERIMENT.md) records QA1–QA12, negative results and the accepted rollback. The exact low-level corruption mechanism was never established; it is not a current mapping or gameplay task.

The [v1.29 rollback source](https://github.com/andrewclunn/Secret-of-Evermore-Casual-Run/blob/e9b223d13e588d8f63191d12a7d66d1a0181314f/Build/Secret_of_Evermore_Casual_Run_v1.33.asm#L48740-L48816) gives the precise production contract. In the current US build the following are byte-identical to the clean ROM:

| Site | Restored behavior |
| --- | --- |
| `$C0FFD6` | Cartridge type `$02` (no DSP-1 requirement). |
| `$C0D934` | Native Mode-7 raster generation, including `$BD = ($BB - $40) & $FF` for the facing calculation. |
| `$C0CE35` | Native yaw integration: `$14B0 += $14B2`, rounding into native heading `$BB`. |
| `$C0C1EC/$C0C97A/$C0D78E` | Native reads of minimap visibility `$0B1D`. |

The retained [historical code](../baserom/graphics/raster.ts) is kept for exact build parity, not as an active renderer:

| Range | Historical role |
| --- | --- |
| `$F7EC00–$F7ED3B` | v1.27 DSP-1 Parameter/Raster (operations `$02/$0A` via `$006000`) generates 224 scanlines, four matrix words per row, into native HDMA workspaces `$7FD000/$7FD380`. |
| `$F7EE00–$F7EE25` | v1.27 signed half-rate yaw replacement. |
| `$F7EF00–$F7EF12` | v1.28 wrapper deriving the facing helper then jumping to the DSP raster. |

The [v1.27/v1.28 source](https://github.com/andrewclunn/Secret-of-Evermore-Casual-Run/blob/e9b223d13e588d8f63191d12a7d66d1a0181314f/Build/Secret_of_Evermore_Casual_Run_v1.33.asm#L48453-L48567) confirms these roles. A bounded direct long-call/jump scan of the current ROM finds only the internal `$F7EF0F → $F7EC00` link and no production entry into those historical routines. A separate future research project would be needed before any reactivation. See the [DSP-1 hardware reference](https://snes.nesdev.org/wiki/DSP-1) only for interpreting the preserved experiment.

### Active minimap repair

The [live Windwalker module](../baserom/graphics/windwalker.ts) groups the v1.28/v1.29 changes that did survive. Native `$C0BEB7` previously selected graphics at `$C56FBB–$C577BA`; this 2 KiB raw OBJ tile block overlaps the inherited [weapon-experience routine](../baserom/progression/weapon-experience.ts) at `$C57410` and adjacent [weapon action code](../baserom/combat/weapon-actions.ts). The patch now selects the clean copy at `$F68000–$F687FF`. Native `$C0BEC0–$C0BECA` sets VRAM word address `$6C00`, length `$0800`, and calls `$808650` for the transfer. The larger recovered [copy span](../baserom/maps/relocations.ts) begins at `$F67FC0` (clean source `$C56F7B`) and ends at `$F68802`, including a 64-byte prefix and 3-byte suffix beyond the observed DMA source; these adjacent bytes are preserved without claiming additional consumers. See the [native VRAM/DMA register reference](https://snes.nesdev.org/wiki/PPU_registers) for the address units.

Native Windwalker setup at `$C0C9CE` originally called `$808F85`. The surviving hook calls `$F7EF40–$F7EF50`, which invokes the original call, preserves accumulator and processor status and sets minimap visibility `$0B1D = 1` once. The original visibility toggle at `$C0C5ED/$C0CD76` still loads, XORs bit 0, and stores that word. Existing controller interception immediately before the toggle is separate from the DSP rollback. Thus the native renderer and steering remain in control, while the repaired minimap begins visible and remains toggleable.

[Regression tests](../test/windwalker-timeline.test.ts) compare the native cartridge/raster/yaw/toggle bytes, the restored setup hook, the exact clean graphics copy and the absence of direct long entry to the old DSP routines. The historical QA was performed at v1.29; these are current ROM-backed static checks, not a new emulator test.

## Unresolved

| Range or module | Known boundary | Next evidence to collect |
| --- | --- | --- |
| [Window checks](#retired-dialogue-dispatcher) | Historical dispatcher and four class meanings recovered; native display hooks restored; only the separate close hook is confirmed live. Fourth comparison tail was originally complete. | Verify no unexpected indirect entry into the retired comparison in an emulator before reclaiming bytes. |
| [Window fragments](#retired-dialogue-dispatcher) | `$F7EA52–$F7EAA9` exactly matches the superseded v1.22 theme bridge tail. All 43 encoded TEXT operands from `$F7EAAA–$F7EAFF` have upper-left speaker class 2. | Identify the preceding `$F7E9E6–$F7E9FF` fragment and the separate 43-word list's original reader, if any. |
| [Bank F7](#retired-dialogue-dispatcher) `$F7700F–$F7932B` | Historical reader and classes recovered. All 2,174 populated offsets from `$04EF` onward match relocated dialogue pointers; the earlier 217 entries all contain lower narration class 3. | Watch for unexpected reads during emulator QA; do not reclaim until confirmed inert. |
| [Map record words and display header](#record-words) | BG1, BG2, shape profiles, level/motion/trigger flags, six scroll modes, camera target/flag lifecycle and ordinary sprite depth/sort/attribute rules are mapped. | Investigate other camera flag bits, bit 14 setters, skipped header word and collision bit 7; verify the shape and sprite rules with runtime movement, object stamps and rendering. See the [US collision reference](https://github.com/r-bin/everscript-vscode/blob/132697ff4f2c9bdef96f37cae9da6624f5501346/docs/map-format/map_collision_mechanics.md) and [PPU documentation](https://snes.nesdev.org/wiki/PPU_registers). |
| [Native SRAM](#native-sram-save-slots) | Four slots, all six DMA regions, named actor fields, map ID, menu and checksum paths recovered; inventory, equipment, progression, ingredient usage and market words mapped; read-only inspector and native tests. | Verify absolute bank-$30 actor operands with emulator traces, identify remaining actor and scene fields, and test real SRAM samples. |
| [Timeline routines](#timeline-initialization) | Recovered active post-Mungola entry, 24 named initializer flags (including scene follow-up, save restore and outro selectors), two byte/landing-state variables, site words and Omnitopia control codes. Earlier entry-hook approach was superseded; no direct caller to `$FC801E` found. | Trace any indirect alternate entry and verify the complete scene-follow-up/alternate-lab lifecycle (`$04A5/$04CF`) at runtime; keep differing initializer behavior until emulator QA. |
| [Disabled native calls and audio envelope bypass](#disabled-native-calls) | The BG3 window-frame writer, APU commands and SPC700 branch destination are confirmed in the US ROM. | Verify affected window styles, audible effects and event context in an emulator before changing suppression or the envelope bypass. |
| [Native event edits](#native-event-edits) and [engine patches](../baserom/engine/) | Partial writes can change an operand inside an existing instruction. | Inspect the surrounding bytes in the clean dump. Start from a [known event entry](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2863-L2874) or a CPU caller before assigning a mnemonic. |

For each new mapping, record the CPU address, byte range, reader and evidence for the interpretation. Rebuild and run `npm run verify` after each conversion. Byte parity checks encoding. Emulator traces establish behavior.
