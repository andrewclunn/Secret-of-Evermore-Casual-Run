# Maps

Run `npm run map -- pyramid 25 61` from the project root to find a cell, its shared record and matching scripts. No ROM is needed. Use `market` or `white-castle` for the other two maps.

The [Market](market.ts), [Pyramid](pyramid.ts) and [White Castle](white-castle.ts) modules define map dimensions, origins and trigger rectangles. The [data directory](data/) contains cell IDs and editable uncompressed records. [Relocations](relocations.ts) copy the remaining matched intervals from the clean cartridge. See the [map decoder and editing example](../../docs/mappings.md#grids).

Use [the compressed record editor](data/white-castle-records.ts) for White Castle. The [worked example](../../docs/mappings.md#white-castle-compression) shows how to inspect a shared record and preserve the packed slot.
