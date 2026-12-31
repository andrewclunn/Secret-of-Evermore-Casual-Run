// Native US window records: slot address = $034D + slot * $2C.
// The event VM runs with DB=$80, so these offsets address low WRAM.
// See docs/mappings.md#native-window-record-and-close-path.
export const windowRecord = {
  first: 0x034D,
  stride: 0x2C,
  current: 0x008E,
  marginX: 0x0A,
  marginY: 0x0C,
  y: 0x14,
  x: 0x16,
  width: 0x1C,
  height: 0x1E,
  pixelHeight: 0x20,
  pattern: 0x26,
  tileAttributes: 0x28,
  flags: 0x2A,
} as const

export const windowFlags = {
  borderless: 0x01,
  active: 0x02,
} as const

export const windowNative = {
  clearInterior: 0x8CADE5, // native clear entry; falls through to the full erase if active
  commitClear: 0x8CC55D,  // may reopen a pending native notification
  eraseContainer: 0x8CADF6,
  uploadFrame: 0x8CAC16,
  livePattern: 0x7E0B15,
  liveFrameSelector: 0x7E0B17,
} as const

// These are the four retired presentation classes, NOT the current global
// preset IDs. Their original source labels and consumers survived in v1.33.
export const legacyClass = {
  lowerRightSpeaker: 1,
  upperLeftSpeaker: 2,
  lowerNarration: 3,
  centerNarration: 4,
} as const
export type LegacyClass = typeof legacyClass[keyof typeof legacyClass]

type LegacyLayout = {
  inline: number
  comparison: number
  opcode: 0x44 | 0x47
  x: number
  y: number
  width: number
  height: number
  flags: number
}

export const legacyLayouts: Record<LegacyClass, LegacyLayout> = {
  [legacyClass.lowerRightSpeaker]: {
    inline: 0xD29E22, comparison: 0xF7694B, opcode: 0x44, x: 10, y: 10, width: 20, height: 8, flags: 0,
  },
  [legacyClass.upperLeftSpeaker]: {
    inline: 0xD29E36, comparison: 0xF7697B, opcode: 0x44, x: 2, y: 2, width: 20, height: 8, flags: 0,
  },
  [legacyClass.lowerNarration]: {
    inline: 0xD29E18, comparison: 0xF769AB, opcode: 0x47, x: 6, y: 21, width: 20, height: 6, flags: windowFlags.borderless,
  },
  [legacyClass.centerNarration]: {
    inline: 0xD29E2C, comparison: 0xF769DB, opcode: 0x47, x: 4, y: 10, width: 24, height: 6, flags: windowFlags.borderless,
  },
}
