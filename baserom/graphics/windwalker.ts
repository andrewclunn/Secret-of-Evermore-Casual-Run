import { hook, routine } from "../../src/cpu.ts"

// v1.28 repaired the minimap OBJ tiles because the original source overlaps
// the inherited weapon-experience code at $C57410. Copy from the clean ROM,
// not from the patched image (maps/relocations.ts).
export const worldMapObj = {
  source: 0xC56FBB,
  destination: 0xF68000,
  size: 0x0800,
  vramWordAddress: 0x6C00,
} as const

export const minimapVisible = 0x0B1D
export const nativeFlight = {
  cartridgeType: 0xC0FFD6,
  raster: 0xC0D934,
  yaw: 0xC0CE35,
  minimapReads: [0xC0C1EC, 0xC0C97A, 0xC0D78E],
  minimapToggles: [0xC0C5ED, 0xC0CD76],
  setupCall: 0xC0C9CE,
  setupNative: 0x808F85,
  setupWrapper: 0xF7EF40,
} as const

export default [
  // The native loader transfers this source to VRAM $6C00 using $808650.
  routine(0xC0BEB7, 0xC0BEC0, [
    ["LDX_imm", worldMapObj.destination & 0xFFFF], ["STX_dp", 0x26],
    ["LDA_imm8", worldMapObj.destination >>> 16], ["STA_dp", 0x28],
  ]),

  // v1.29 restores all native visibility reads and initializes only once on
  // Windwalker setup, leaving the ordinary toggle in control afterwards.
  hook(nativeFlight.setupCall, nativeFlight.setupWrapper, 4),
  routine(nativeFlight.setupWrapper, 0xF7EF51, [
    ["JSL", nativeFlight.setupNative], ["PHP"], ["REP", 0x20], ["PHA"],
    ["LDA_imm", 1], ["STA", minimapVisible], ["PLA"], ["PLP"], ["RTL"],
  ]),
]
