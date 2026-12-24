# Expansion data

The [F7 stride table](stride-F7.ts) still needs a confirmed reader. See the [research notes](../../docs/mappings.md#unresolved). The active [window handler](../dialogue/window-handler.ts) uses a separate table.

The feature modules now own the other expansion writes. Find the [New Game Plus reset](../events/new-game-plus.ts), [save prompts](../events/save-points.ts), [bead shop](../events/bead-shop.ts), [alchemy families](../progression/alchemy.ts), [tiles](../graphics/tiles.ts) and [maps](../maps/) by feature. For any CPU address, rebuild and look up the containing range in the generated TSV.

Each single offset or inclusive pair in `slots` is relative to `$F77000`. For example, the first two offsets in the value-4 group are `$04EF` and `$04F2`. Search for those IDs in [bank F8](../dialogue/bank-F8.ts). Offsets advance by three. Missing offsets have no write. Matching a message ID does not establish what a value does.
