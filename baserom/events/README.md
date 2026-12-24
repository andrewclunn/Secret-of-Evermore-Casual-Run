# Events

[Rewards](rewards.ts), [arena](arena.ts) and [Pyramid transitions](../pyramid/transitions.ts) show how the VM helpers encode conditions, calls and map changes. The D2–DB files still contain individual byte edits. Use the [event decoder references](../../docs/mappings.md#events) to trace the containing script first.

Search [window call sites](../dialogue/sites.ts) by opcode address for shared presets. The [event helpers](../../src/event.ts) encode direct calls, text IDs, clear commands and padding. See [the bank examples](../../docs/mappings.md#choosing-a-preset-for-one-conversation) before moving a target.
