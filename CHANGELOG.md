# Changelog

## 2.7

- Restores the native Skelesnail name in spell targeting, where 2.6 displayed
  “nk”; the native name pointer is restored without changing enemy rewards.
  The incorrect label was confirmed in game; the corrected pointer is checked
  by ROM-backed tests, with a fresh in-emulator display check still pending.

- Fixes #7: the Dog no longer repeatedly sniffs an ingredient spot after a
  successful pickup. Restore the native success branch around the failure-only
  object update; double ingredient pickups and sniff experience remain enabled.
  The one-byte gameplay correction was verified manually in Test D.
- First release built from the converted TypeScript source. The feature modules,
  mapping guide, map/save inspectors and regression tests improve maintainability
  without changing other gameplay. Historical withdrawn DSP-1 code stays retired.
- A comparison with the approved 2.6 ROM shows two changed gameplay bytes and
  two checksum bytes only. The complete 2.7 IPS is independently applied to the
  original unheadered U.S. ROM and verified against the reproducible build.
  Deferred gameplay investigations remain in [TODO.md](TODO.md).

## 2.6

- Fixes the Pyramid character-switching and staircase issue reported in #5.
  Before reunion, only the Boy can use the stairs and upper-floor exterior
  transitions. The Pyramid Select scripts use the actual selected character
  instead of a temporary script actor; original coordinate saves remain intact.
- The four Dog pressure-panel doors latch open and restore their open state
  and depressed panels when the lower floor is reloaded. Their flags reset
  on both New Game Plus and ordinary-timeline resets.
- The Dog's entrance water jump is now one-way inward to prevent an apparent
  exit through a closed gate.
- Corrects Blimp's ingredient offer window theme after teaching Revive and
  Crush, and assigns Cecil's theme to the NG+ arena audience interruption.
- Promoted the user-tested v2.6QA6 ROM without changing any ROM bytes.
  The cumulative ASM and IPS independently reproduce the approved 4 MiB ROM.

## 2.5

- The Prehistoria village hut NPC's opening-Raptor victory reward is now the
  Magic Gourd instead of a Grass Vest. Grass Vests can still be purchased.
- The reward dialogue thanks the party, grants the Gourd, and explains the
  reflection, blue portrait outline, and controller 3 Start command. Existing
  Gourd ownership takes priority and gives the explanation, including in New
  Game Plus. Nonqualifying visits without a Gourd use the jungle warning.
- Uses native Gourd ownership and the original early reward qualification.
  Repeat visits do not duplicate the reward; the old Grass Vest dialogue flag
  and armor capacity do not block Gourd acquisition. The native Dog replies,
  Nobilia trade and final Dark Forest copy reward remain available.
- Controller 3 Start takes priority over an overlapping controller 1 Start,
  preventing shared input from also opening or closing a ring menu. Independent
  controller 1 Start and controller 2 join/drop retain their behavior.
- Promoted the user-approved v2.5 Test 2 without changing ROM bytes. Default
  builder, direct Asar assembly and independent IPS application reproduce the
  same 4 MiB ROM. Emulator checks cover the reward branches and repeated
  conversations, dialogue display, Start overlap, held Start, reflection
  formation/dismissal and existing controller inputs.

## 2.4

- Successful sniffed-ingredient pickups now award Dog growth according to form:
  Prehistoric 10 character EXP / 4 attack-skill points; Sacred Dog 100 / 2;
  Poodle 1,000 / 1. Podunk and Toaster retain 50 / 4.
- Ingredient identities, quantities and capacity checks are unchanged. Progress
  remains shared between forms. Native attack-skill notifications and the level-3
  cap are retained; large EXP awards process all earned character levels.
- A one-pixel blue silhouette outline around the Boy's portrait indicates that
  the reflection is absent and ready to summon. Active reflections, cooldowns
  and unavailable formation suppress it.
- Oracle Bone transformations briefly brighten the Dog's palette. Existing
  combat stats, HP and form-specific movement speeds are retained.
- Magic Gourd description: "Player 3: press START to summon or dismiss a shadow copy."
- Oracle Bone description: "Press L to change your dog's form. R makes him sniff."
- Promoted the user-approved 2.4 test without changing ROM bytes. Reward, cap,
  full ingredient pickup, control, visual and reflection regression checks pass;
  both descriptions were visually verified in the native rare-item menu.

## 2.3

- With the Oracle Bone, press L to cycle Prehistoric Dog → Sacred Dog → Poodle
  → Prehistoric Dog. Holding L changes form once. Toaster Dog ignores L.
- Player 1 controls this in single-player, whether controlling the Boy or Dog.
  When player 2 controls the Dog, only player 2 can transform it.
- R retains native sniff behavior in single-player and co-op. L no longer
  commands sniff, including before acquiring the Oracle Bone.
- Uses native form graphics, portraits, palettes and stat recalculation;
  transformations preserve current HP and level. Native scripted form changes
  retain priority.
- Headless tests cover the unlock, cycle, held-button behavior, toaster,
  controller ownership, sniffing and transformations alongside the reflection.
  The existing reflection regression suite also passes on this build.
- Promoted the user-tested Dog Forms build without changing ROM bytes; updated
  the default build, player guide and release artifacts to 2.3.

## 2.2

### Third-player reflection

- The Magic Gourd enables an optional third human-controlled player alongside
  the Boy and Dog. Use a Multitap in physical controller port 2 and press Start
  on logical controller 3 to form or dismiss the reflection.
- The reflection uses the Boy's existing jeans blues across its whole body,
  including skin, hair and outlines. It has no AI, menus or NPC interaction.
- Each formation captures the Boy's current HP, equipped weapon and combat
  record. Later changes to the Boy do not update that reflection. Its HP can
  decrease but cannot be restored; HP and charge meters are hidden.
- Controller 3 uses the D-pad to move, A to attack and B to walk/charge faster.
  Its position, HP and charge are independent of the original party.
- Formation requires both ordinary party members to be present and alive, an
  equipped weapon, an area permitting attacks, and available normal gameplay.
- Dismissal and event/room despawns use a two-second cooldown; death uses one
  minute. The timers advance during gameplay. Press Start again to reform.
- The clone is excluded from single and multiple spell target selection,
  avoiding the targeting freeze encountered during testing.
- Corrected three inherited ROM-title checks that prevented controller 2 from
  joining Casual Run. Player 2 can control the Dog while the clone is active.

### Reward changes

- Defeating the final/third Dark Forest copy grants the Magic Gourd if missing.
  The original Nobilia trade remains available, allowing an earlier unlock.
- The Crusader Sword moves from the Dark Forest copies to Footknight's
  chessboard victory scene, after the existing checkmate dialogue.
- Already-owned rewards skip their grant and acquisition notification. An
  already-owned Crusader Sword also leaves current equipment alone.

### Release and documentation

- Updated the cumulative player guide, installation links, build default,
  save-state/Multitap instructions, credits and outstanding work.
- Reused the approved PoC 04 ROM bytes for this release. Its source, ROM and
  full IPS-from-clean build are verified to reproduce the same output.
- The optional three-player feature still has limited campaign coverage. Full
  enemy/area-spell and status immunity, all weapon EXP paths, palette pressure
  and every boss/cutscene interaction remain areas for further testing. See
  [technical notes](Build/ShadowPrototype/README.md) for the precise coverage.

## 2.1

- Added a dedicated borderless Boy dialogue style for the opening Podunk and
  initial laboratory scenes. The new style uses a blank background with no
  frame, lower-screen placement and the Boy's existing text voice.
- Routed those opening Boy passages through the new style while keeping later
  ordinary Boy dialogue, Carltron and Professor presentation unchanged.
- Preserved the style's borderless container setting when constructing the
  text window. The normal bordered Boy style still handles later dialogue,
  including the subsequent "Now what?" passage.

## 2.0

The cumulative baseline introduced the revised story/world dialogue and speaker
presentation, contextual save conversations, regional enemy-drop economy,
expanded quality-of-life and progression fixes, native-audio baseline, two-player
integration, controls/menu changes and optional New Game Plus described in the
[player guide](README.md).
