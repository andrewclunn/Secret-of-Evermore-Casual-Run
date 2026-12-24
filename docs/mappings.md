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

The headers remain literal. The lists describe triggers only. The [relocations](../baserom/maps/relocations.ts) copy six exact intervals from the clean cartridge. Their boundaries indicate byte matches. They do not prove that each interval contains a single asset. A native tool may reject an expansion pointer because it checks the original cartridge bounds.

## Events

The [pointer conversion](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L408-L419) and [script-table initialization](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2818-L2823) explain the two steps in [Pyramid routes](../baserom/pyramid/transitions.ts). Add the word at `$D28000` (`$0294` on this build) to obtain `$D28294`. Add the trigger ID as a byte offset, then unpack the three-byte target into an upper half-bank. For example, trigger `$0099` selects `$D2832D`, whose bytes `80 66 15` resolve to `$FCE680`.

| Editing question | Reference and remaining uncertainty |
| --- | --- |
| Who moves through a staircase? | [Entity selectors](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L473-L487), [current-player condition](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L879-L884), [map IDs](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L85-L91) and [map change](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1495-L1513). Map coordinates are in units of eight pixels. |
| What happens on SELECT? | [Character switch](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2243-L2256), [control opcodes](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2689-L2705) and [script assignment](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1663-L1683). The precise role of the assignment operands and several [global script IDs](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L566-L583) still needs a runtime trace. |
| Which bit is being changed? | [Flag and variable reads](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L730-L761), [writes](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1296-L1312) and [byte/word stores](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1400-L1420). For a permanent flag, add the index divided by eight, rounded down, to `$2258`. The low three bits select the bit. |
| Why do duplicate rewards skip the message? | [Magic Gourd ownership](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L896-L908), [Crusader Sword ownership](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L987-L992) and [unwindowed text](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1835-L1846) correspond to [rewards.ts](../baserom/events/rewards.ts). The [release notes beside the original routine](../Build/Secret_of_Evermore_Casual_Run_v2.6.asm#L58068-L58116) document the equipment side effects. |

## Dialogue

[Text pointer decoding](https://github.com/black-sliver/SoETilesViewer/blob/57ea193df1ad00dbd51341707f3488f42c2c2c15/text.h#L20-L36) and [the dictionary reader](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L550-L626) explain why text and event addresses require separate helpers. A display ID is an offset from `$D1D000`. Bit 23 signals compression. The remaining bits select a lower half-bank. The native viewer has a bank limit, so use the formula when inspecting expansion addresses.

The [dialogue banks](../baserom/dialogue/) pair each converted pointer with its text. For example, display ID `$04EF` at `$D1D4EF` points to `$F80000` in [bank F8](../baserom/dialogue/bank-F8.ts). The compiler reserves a terminator. Shorter messages clear their old tail. Remaining `line` entries have fixed lengths because a complete pointer or independent slot has not been established. Preserve substitutions and pauses until their rendering is confirmed.

## Experience

The two [level curves](../baserom/progression/experience.ts) are mapped from the 2.6 ROM itself. At CPU `$CF80E3` and `$CF816B`, look for `AF D3 8B 8C` and `AF FF 8C 8C`. They read the first nonzero thresholds into the Boy and Dog progression paths. Indexed reads at `$CF833D` and `$CF8522` use `$CC8BD0` and `$CC8CFC`. Each table holds 99 little-endian 24-bit totals, including zero for level 1. The [runtime notes](../Build/Secret_of_Evermore_Casual_Run_v2.6.asm#L55-L63) identify the Dog's next threshold at `$4FCB`.

[Evermizer's alchemy adjustment](https://github.com/black-sliver/evermizer/blob/b0401d9b6576004c8640886719510d39340bed57/main.c#L1908-L1933) identifies the nine bytes at file offset `$045B9C`. For enemy awards, use [Evermizer's record offsets](https://github.com/black-sliver/evermizer/blob/b0401d9b6576004c8640886719510d39340bed57/data.h#L717-L725) and [character record reader](https://github.com/black-sliver/SoETilesViewer/blob/57ea193df1ad00dbd51341707f3488f42c2c2c15/characterdata.h#L61-L100). The native 74-byte records starting at `$CEB678` differ from runtime actor structures and the reflection's private snapshot. Follow [sniff.ts](../baserom/dog/sniff.ts) into [growth.ts](../baserom/dog/growth.ts) for live Dog rewards.

## Unresolved

| Range or module | Known boundary | Next evidence to collect |
| --- | --- | --- |
| [Bank F7](../baserom/expansion/stride-F7.ts) `$F7700F–$F7932B` | 2,391 nonzero entries on a three-byte stride. Dots leave holes untouched. | Trace an indexed read. The stride alone cannot establish a connection to [display IDs](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L1816-L1846). |
| [Bank FF](../baserom/expansion/words-FF.ts) `$FF31AE–$FF77AF` | Pairs frequently decode as `$4600`. Rows group 32 words for editing. | Trace the loader after the [White Castle trigger prefix](../baserom/expansion/white-castle-tail.ts). Compare [SoETilesViewer's resource readers](https://github.com/black-sliver/SoETilesViewer/blob/57ea193df1ad00dbd51341707f3488f42c2c2c15/spriteblock.h#L124-L155) before inferring graphics, compression or dimensions. |
| [Bank F0](../baserom/expansion/bank-F0.ts) and [bank FC](../baserom/expansion/bank-FC.ts) | Large data spans follow relocated records. | Compare against the [map reader](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2850-L2871) and [ROM addressing code](https://github.com/black-sliver/SoETilesViewer/blob/57ea193df1ad00dbd51341707f3488f42c2c2c15/rom.h#L53-L84). Establish the end of each resource from its consumer. |
| [Bank FD](../baserom/expansion/bank-FD.ts) `$FD8000` | Flag and word stores are decoded in order. | Find the caller and validate each flag against the [flag list](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/data.h#L824-L1065). Some labels remain uncertain upstream. |
| [Event banks D2–DB](../baserom/events/) and [engine patches](../baserom/engine/) | Partial writes can change an operand inside an existing instruction. | Inspect the surrounding bytes in the clean dump. Start from a [known event entry](https://github.com/black-sliver/SoEScriptDumper/blob/d5ac6f390a50e6aa8c59a1c410e6affe49feb8f2/list-rooms.cpp#L2863-L2874) or a CPU caller before assigning a mnemonic. |

For each new mapping, record the CPU address, byte range, reader and evidence for the interpretation. Rebuild and run `npm run verify` after each conversion. Byte parity checks encoding. Emulator traces establish behavior.
