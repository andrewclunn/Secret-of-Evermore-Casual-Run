# 2.8 ring menu prototype

Build independently of the 2.7 release:
```sh
node src/index.ts ring-preview "path/to/clean US ROM.sfc"
```

The opt-in [module](../baserom/menu/ring-details.ts) leaves normal rebuild and verify unchanged. The output is `artifacts/SoE-Casual-Run-2.8-Ring-Preview-02.sfc` (also IPS and address map).

The shared native window constructor at `$CEA155` sets the fields of window slot zero (`$034D`). This prototype changes the 28×2-tile label to 26×3 tiles, centered horizontally (208×24 pixels). Slot zero has a $500-byte work area at `$7FA000`; 26×3×16 bytes fit without overlapping the other window. The first line retains native labels/counts/comparisons, except armor defense comparisons move to the second line. New text uses the same native renderer (`$8C9E03`) with the cursor at x=4, y=12; the wrapper restores the original cursor, flags, registers and text pointer. Unmapped selections may have an empty second line.

Selected icon IDs are indexed from the current ring state pointer `$95` (selection at +2, list at +4). Their even offsets index the descriptor pointer table at `$8E8000`; the descriptor's +6 word is the weapon/formula ID. For weapons, progress/level are the packed word at `$7E0ADD + ID` (progress scaled from 0–255 to percent). Formula progress and level are separate words at `$7E2F52 + ID` and `$7E2F98 + ID` (100 progress points per level). See the [SRAM and alchemy mappings](mappings.md#alchemy-families). At level cap, the line says MAX. The original menu numeric scratch at `$7E2FF4` holds the temporary ASCII text.

Expansion code and data are reserved at `$F57000–$F57FFF`. The linker checks for overlap and tests verify the untouched release bytes. The preview does not change game balance, inventory or saves. Main ring navigation was exercised in Snes9x; a native ring with injected test icon IDs and stat values rendered item descriptions and both dynamic level/progress formats. This is deliberately an experimental layout, not a release.

## Preview 02 wording

Player Status (both characters) and Weapon Skill leave the second line blank. The collar and shirt equipment icons identify Dog's equipment and Boy's equipment respectively. Action is labeled CPU behavior; Alchemy is labeled Formulas and ingredients. Essence cures status ailments, Pixie Dust grants automatic revival, Wings return to the area entrance, and the Pouch contains goods, charms and rare items. Call Bead retains Summon an ally. The window geometry and dynamic numeric displays are unchanged.
