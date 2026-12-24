import { little } from "./patch.ts"

// Event scripts use packed upper half-banks starting at $D28000.
export function pointer(cpu: number) {
  if (!Number.isInteger(cpu) || cpu < 0xd28000 || cpu > 0xffffff || !(cpu & 0x8000))
    throw Error("Invalid event address " + cpu.toString(16))
  return little(((cpu >>> 16) - 0xd2) * 0x8000 + (cpu & 0x7fff), 3)
}

export const call = (cpu: number) => [0x29, ...pointer(cpu)]
export const skip = (bytes: number) => [0x04, ...little(bytes)]
export const setFlag = (id: number, value: boolean) => [0x0c, ...little(id), value ? 0xb1 : 0xb0]
export const ifClear = (id: number, distance: number) => [0x09, 0x85, ...little(id), ...little(distance)]
export const end = 0x00
