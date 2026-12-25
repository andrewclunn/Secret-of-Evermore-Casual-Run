# Engine

Start with [hooks](hooks.ts) for calls into expansion code and [symbols](../symbols.ts) for the target addresses. Level tables now live in [progression](../progression/experience.ts). See [character record offsets](../../docs/mappings.md#experience) and [unclassified native patches](../../docs/mappings.md#unresolved) before interpreting isolated operands.

[System](system.ts) and [menu and combat](menu-and-combat.ts) use full instructions for identified hooks. The hook size includes any padding. For [disabled calls](native-calls.ts), the target identifies the original US routine. Run the ROM-backed tests before porting those sites.

Follow [equipment and combat](../../docs/mappings.md#equipment-and-combat) for weapon stats, experience, charge and action selection. The [Player 3 reader table](../reflection/record-reads.ts) owns both ends of each record hook.

Follow [menu options](../menu/options.ts) for the Equipment label and inventory check. [Native input](../controls/native-input.ts) covers switching, charging and sniffing. The remaining unidentified writes in C1 and DC are grouped in [unresolved.ts](unresolved.ts) with their [evidence and open questions](../../docs/mappings.md#unresolved).
