# Secret of Evermore ROM mapping guide

This index pairs Casual Run edits with evidence for the US cartridge layout. Upstream links pin the exact revisions inspected. Expansion addresses belong to this hack. A reference for a native format does not establish what a relocated block does.

Use the generated TSV to find which module owns an address. For example, CPU `$FCEB70` corresponds to file offset `$3CEB70`. The CPU column uses canonical HiROM banks `$C0–$FF`. Upstream code often uses mirrors such as `$928000` for `$D28000`. Only convert known ROM addresses this way. The [original ASM notes](../Build/Secret_of_Evermore_Casual_Run_v2.6.asm#L27-L81) distinguish CPU, runtime and file coordinates. For release hashes use the [verified build guide](README.md#reproduce-26).

## Maps

[SoEScriptDumper's US constants](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L19-L29), [directory reader](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2850-L2871) and [trigger decoder](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2896-L2950) establish the format used in [maps.ts](../src/maps.ts). The directory begins at `$DFFDE7`. Each four-byte slot starts with a three-byte address. Keep the fourth byte intact. After 13 header bytes, each list stores its byte length followed by six-byte rectangles in Y1, X1, Y2, X2, script ID order. The ID occupies two bytes.

| Map | Directory slot | Original → relocated | Step / action triggers | First address after lists |
| --- | --- | --- | ---: | --- |
| [Market](../baserom/maps/market.ts) | `$DFFE0F` | `$DFAAEB → $FC0000` | 11 / 58 | `$FC01AF` |
| [Pyramid lower floor](../baserom/maps/pyramid.ts) | `$DFFF3B` | `$DED770 → $F01000` | 47 / 24 | `$F011BB` |
| [White Castle Dog Maze III](../baserom/maps/white-castle.ts) | `$DFFFB3` | `$DCF0C2 → $FF3000` | 28 / 0 | `$FF30B9` |

The first four header bytes store the trigger origin X/Y and grid width/height. The last nine bytes remain literal. [Seven clean-cartridge copies](../baserom/maps/relocations.ts) supply unchanged intervals. Their boundaries indicate matching bytes, which can span multiple resources.

### Grids

The [grid encoder](../src/maps.ts) stores a row-major array of **record IDs**. The values in the source are zero-based decimal indexes. The ROM stores the corresponding work RAM offsets. Each cell occupies two bytes and each expanded record occupies eight. The offset equals `2 × width × height + 8 × ID`. The first word of the grid payload is a cell, even when it happens to equal the preceding decoded length.

| Map | Origin X,Y | Cells | First cell | Record source |
| --- | --- | --- | --- | --- |
| [Market](../baserom/maps/data/market-rows.ts) | 5, 3 | 48 × 76 | `$FC0452` | [1,807 triples](../baserom/maps/data/market-records.ts) from `$FC20DA` |
| [Pyramid](../baserom/maps/data/pyramid-rows.ts) | 6, 13 | 120 × 73 | `$F014BF` | [1,074 triples](../baserom/maps/data/pyramid-records.ts) from `$F05937` |
| [White Castle](../baserom/maps/data/white-castle-rows.ts) | 0, 0 | 128 × 70 | `$FF31B0` | 336 [editable records](../baserom/maps/data/white-castle-records.ts) in the mode-3 block at `$FF77B3` |

**How to check the layout in a debugger**

1. At `$D08F63` the loader indexes the [native directory](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2850-L2870) by four times the map ID. Follow the reads through `$D08FC8`. The first two bytes go to `$0F86/$0F88`. Width and height go to `$08EE/$08F0`. The engine multiplies each dimension by 16 for pixel dimensions.
2. At `$D09170–$D091A1` the game sets the destination bank to `$7F` and calls `$8C988D` for the grid and the following resource. The mirror at `$CC988D` reads a mode and decoded length. Mode zero copies the following words. An outer length precedes the mode byte and includes the three-byte inner header. For White Castle the five bytes at `$FF31AB` are `03 46 00 00 46`. Therefore the grid spans `$FF31B0–$FF77AF`. The old interpretation began one word too early.
3. The next three bytes in each of these maps are `01 00 00`. The second block has its own length and mode. At `$D091AF–$D09250`, the routine divides the second decoded length by six and rearranges each six-byte entry into an eight-byte record, clearing the last word. The Market and Pyramid write uncompressed triples. The exact meaning of all bits in each word still needs tracing.
4. At `$CFAC83–$CFAD09`, the game selects the action or step list, shifts the probe coordinates right four bits and adds the header origin. Comparisons reject coordinates below the minimum or at/above the maximum. Action checks move the probe forward first. Supply the **probed cell** to the [inspector](../src/inspect-map.ts).

Run `npm run map -- pyramid 25 61` without a ROM. In 2.6 this gives cell `$F04E21`, record 729 at `$F06A4D`, and step trigger `$0D98` at adjusted coordinates (31, 74). Another cell shares that record. Change the ID in one row to affect a single cell, or edit the record to affect all its uses. The inspector reports the sharing count. It does not simulate collision or game state.

### White Castle compression

Run `npm run map -- white-castle 104 9 base.sfc` with a clean unheadered US ROM. In 2.6, cell `$FF3B80` uses record 87 at `$7F48B8`. Its words are `$2C2E $2904 $8D4A`. Two cells share that record. The step trigger is `$149A`. Omit the ROM path to see the cell, sharing count and triggers alone.

To change both cells, add `[87, [0x2C2E, 0x2904, 0x8D4A]],` to [changes](../baserom/maps/data/white-castle-records.ts) and edit the desired word. To change just one cell to another existing record, edit its ID in [the grid](../baserom/maps/data/white-castle-rows.ts). The meaning of each bit remains open.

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

## Dialogue

[Text pointer decoding](https://github.com/black-sliver/SoETilesViewer/blob/57ea193df1ad00dbd51341707f3488f42c2c2c15/text.h#L20-L36) and [the dictionary reader](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L550-L626) explain why text and event addresses require separate helpers. A display ID is an offset from `$D1D000`. Bit 23 signals compression. The remaining bits select a lower half-bank. The native viewer has a bank limit, so use the formula when inspecting expansion addresses.

The [dialogue banks](../baserom/dialogue/) pair each converted pointer with its text. For example, display ID `$04EF` at `$D1D4EF` points to `$F80000` in [bank F8](../baserom/dialogue/bank-F8.ts). The compiler reserves a terminator. Shorter messages clear their old tail. Remaining `line` entries have fixed lengths because a complete pointer or independent slot has not been established. Preserve substitutions and pauses until their rendering is confirmed.

### Windows

[Window definitions](../baserom/dialogue/windows.ts) combine the global presets, custom styles and local message scripts. The [native window operands](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1775-L1794) include slot, X, Y, width and height. Casual Run repurposes X values `$84–$98`. At `$CCD8EF`, the [window handler](../baserom/dialogue/window-handler.ts) checks for the borderless `$98` style before replacing the selector with an X position. At `$F7EA00`, subtracting `$84` and multiplying by eight selects a row at `$F7EB00`. The handler loads X, border and palette from offsets 0, 2 and 4, then calls `$8CAC16`.

The [global pointer base](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2818-L2820) is `$D2990B`. The 23 entries for script IDs `$02–$18` point to ten-byte scripts beginning at `$F7E900`. Their packed targets retain the bank bit for the canonical address. For example, `00 E9 32` decodes relative to `$928000` to give `$F7E900`. The separate [F7 stride table](../baserom/expansion/stride-F7.ts) is outside this lookup path.

### Choosing a preset for one conversation

[Window call sites](../baserom/dialogue/sites.ts) group addresses by bank and preset. Both helpers take the opcode address. Move a site between presets within the same helper to change only that occurrence. Editing [the preset itself](../baserom/dialogue/windows.ts) changes every caller.

| Site | Encoding |
| --- | --- |
| `select(box.upper, 0xD49C93)` | Keeps the existing [global call](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2376-L2394) at `$D49C93` and writes ID `$03` at `$D49C94`. |
| `replaceInline(box.lower, 0xD48039)` | Replaces a [six-byte box command](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1775-L1799) with `A3 04` and four `4D` no-ops. The next instruction stays at `$D4803F`. |
| [Bank DB](../baserom/events/bank-DB.ts) at `$DBBD5F` | Opens the borderless window, [displays and clears](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1826-L1852) text ID `$21FF` and retains the original padding. |
| [Bank D4](../baserom/events/bank-D4.ts) at `$D4E72D` | [Direct call](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1521-L1539) to `$F69600`. Passing `"canonical"` to `call` retains the high bank bit in `00 16 32`. The default mirror encoding gives `00 16 12`. |

## Experience

The two [level curves](../baserom/progression/experience.ts) are mapped from the 2.6 ROM itself. At CPU `$CF80E3` and `$CF816B`, look for `AF D3 8B 8C` and `AF FF 8C 8C`. They read the first nonzero thresholds into the Boy and Dog progression paths. Indexed reads at `$CF833D` and `$CF8522` use `$CC8BD0` and `$CC8CFC`. Each table holds 99 little-endian 24-bit totals, including zero for level 1. The [runtime notes](../Build/Secret_of_Evermore_Casual_Run_v2.6.asm#L55-L63) identify the Dog's next threshold at `$4FCB`.

[Evermizer's alchemy adjustment](https://github.com/black-sliver/evermizer/blob/b0401d9b6576004c8640886719510d39340bed57/main.c#L1908-L1933) identifies the nine bytes at file offset `$045B9C`. For enemy awards, use [Evermizer's record offsets](https://github.com/black-sliver/evermizer/blob/b0401d9b6576004c8640886719510d39340bed57/data.h#L717-L725) and [character record reader](https://github.com/black-sliver/SoETilesViewer/blob/57ea193df1ad00dbd51341707f3488f42c2c2c15/characterdata.h#L61-L100). The native 74-byte records starting at `$CEB678` differ from runtime actor structures and the reflection's private snapshot. Follow [sniff.ts](../baserom/dog/sniff.ts) into [growth.ts](../baserom/dog/growth.ts) for live Dog rewards.

### Characters

[Character edits](../baserom/combat/characters.ts) specify only changed fields. Use the [74-byte record layout](https://github.com/black-sliver/SoETilesViewer/blob/57ea193df1ad00dbd51341707f3488f42c2c2c15/characterdata.h#L123-L148) with base `$CEB678` and the [reward reader](https://github.com/black-sliver/evermizer/blob/b0401d9b6576004c8640886719510d39340bed57/main.c#L1881-L1893). For example, Bad Dawg is record `$33` and its HP field begins at `$CEC545`. Names in comments identify clean-ROM slots. In 2.6, record `$62` points to `$C46F77` (the bytes for “nk” and a terminator) instead of `$C46F7A` (Skelesnail). The original pointer change is preserved. Verify the actual name-display path before changing it.

[Stat curves](../baserom/progression/stats.ts) use 16-bit values. `$CF8398` and `$CF857D` double the level to index the Boy and Dog tables. Some native branches add ten bytes to the base for a five-level boost. Keep the 111 entries in each edited native curve. Four 100-entry expansion tables replace lookups for [Thug’s Cloak and Wizard’s Coin](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L905-L916). The operands at `$CF8407/$CF85EC` select magic defense and `$CF8443/$CF8628` select evade. Refer to the [Dog recalculation notes](../Build/Secret_of_Evermore_Casual_Run_v2.6.asm#L4490-L4496) for destination RAM.

## Unresolved

| Range or module | Known boundary | Next evidence to collect |
| --- | --- | --- |
| [Bank F7](../baserom/expansion/stride-F7.ts) `$F7700F–$F7932B` | 2,391 nonzero entries on a three-byte stride. The range aligns with display IDs, including `$04EF` for Podunk. | A static search found no direct long indexed read at `$F77000`. Trace a read watchpoint on `$F774EF` while displaying [the opening](../baserom/dialogue/bank-F8.ts). Do not infer style semantics from the stride. |
| [Pyramid, Market and White Castle records](../baserom/maps/data/) | The three raw words and their expanded stride are known. | Trace the consumers of the loaded word fields before naming graphics or collision bits. The [map reader](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2850-L2871) covers triggers only. |
| [Timeline routines](../baserom/events/timeline.ts) | The order and widths of the writes are known. | Identify callers of the two initialization bodies and confirm the remaining [flag labels](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L824-L1065). |
| [Event banks D2–DB](../baserom/events/) and [engine patches](../baserom/engine/) | Partial writes can change an operand inside an existing instruction. | Inspect the surrounding bytes in the clean dump. Start from a [known event entry](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2863-L2874) or a CPU caller before assigning a mnemonic. |

For each new mapping, record the CPU address, byte range, reader and evidence for the interpretation. Rebuild and run `npm run verify` after each conversion. Byte parity checks encoding. Emulator traces establish behavior.
