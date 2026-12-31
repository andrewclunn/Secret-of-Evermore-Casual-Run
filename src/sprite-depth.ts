import { little } from "./patch.ts"

// $CFC773–$CFC7C4: read the actor's cached collision word (+$3C),
// current level (+$18), flags (+$10) and map script override ($23C1).
// Null means this path suppresses the actor's ordinary sprite submission.
// These are attribute mask/base pairs, not final OAM priority numbers.
export const spriteDepth = {
  normal: 0xCC20,
  foreground: 0xCC30,
  resourcePriority: 0xFC20,
} as const

export function selectSpriteDepth(collisionWord: number, actorLevelWord: number,
  actorFlags = 0, mapOverride = 0): number | null {
  for (const value of [collisionWord, actorLevelWord, actorFlags, mapOverride]) little(value)
  if ((actorFlags & 0x0400) && mapOverride) return spriteDepth.foreground
  const group = collisionWord & 0x0F00
  if (group === 0x0800) return null
  const actorLevel = actorLevelWord & 0x30, cellLevel = collisionWord & 0x30
  if (actorLevel < cellLevel) return spriteDepth.foreground
  if (actorLevel > cellLevel) return spriteDepth.normal
  if (collisionWord & 0x1000) return spriteDepth.foreground
  return group === 0x0400 ? spriteDepth.resourcePriority : spriteDepth.normal
}

// $CFC7C6–$CFC7CE combines the actor attribute word (+$0C) with
// the selected pair. $C09042–44 removes the size bit from its mask.
// Generic 8x8 renderer ($C091C7–CE) adds rather than ORs the base byte;
// cached 16x16 renderer can also OR in the VRAM tile-page bit.
export function spritePartAttributes(depth: number, actorAttributes: number,
  resourceAttributes: number, tilePage = 0) {
  little(depth); little(actorAttributes); little(resourceAttributes, 1)
  if (tilePage !== 0 && tilePage !== 1) throw Error("Invalid tile page")
  const pair = depth | (actorAttributes || 0x0200)
  const mask = (pair >>> 8) & 0xFE
  return (((resourceAttributes & mask) + (pair & 0xFF)) & 0xFF) | tilePage
}

// $CFC805–$CFC823: sort key before elevation adjustment, using the
// already-computed screen Y (16-bit value), including mode-2 parallax.
// Zero is the out-of-range sentinel; larger keys are drawn first.
export function spriteSortKey(actorLevelWord: number, screenY: number) {
  little(actorLevelWord); little(screenY)
  const index = (64 + ((actorLevelWord & 0x30) ^ 0x30) * 2 + screenY) & 0xFFFF
  return index < 512 ? index + 128 : 0
}
