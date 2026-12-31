import { little } from "./patch.ts"

// Event scripts use packed upper half-banks starting at $D28000.
export function pointer(cpu: number, bank: "mirror" | "canonical" = "mirror") {
  if (!Number.isInteger(cpu) || cpu < 0xd28000 || cpu > 0xffffff || !(cpu & 0x8000))
    throw Error("Invalid event address " + cpu.toString(16))
  return little((bank === "canonical" ? 0x200000 : 0) + ((cpu >>> 16) - 0xd2) * 0x8000 + (cpu & 0x7fff), 3)
}

export function call(cpu: number, bank: "mirror" | "canonical" = "mirror") {
  return [0x29, ...pointer(cpu, bank)]
}
export const skip = (bytes: number) => [0x04, ...little(bytes)]
export const setFlag = (id: number, value: boolean) => [0x0c, ...little(id), value ? 0xb1 : 0xb0]
export const ifClear = (id: number, distance: number) => [0x09, 0x85, ...little(id), ...little(distance)]
export const end = 0x00

// Forward branches are relative to the end of their displacement.
// Keep the final expression bit explicit at the call site. See docs/mappings.md#events.
export function when(condition: number[], yes: number[], no: number[] = []) {
  const jump = no.length ? skip(no.length) : []
  return [0x09, ...condition, ...little(yes.length + jump.length), ...yes, ...jump, ...no]
}

export const globalScript = (id: number) => [0xA3, ...little(id, 1)]
export const changeMap = (map: number, x: number, y: number) =>
  [0x22, ...little(x, 1), ...little(y, 1), ...little(map)]

export function small(value: number) {
  if (!Number.isInteger(value) || value < 0 || value > 15) throw Error("Expected a 4-bit literal")
  return 0xB0 + value
}

export const setByte = (ram: number, value: number) => [0x14, ...little(ram - 0x2258), small(value)]
export const setWord = (ram: number, value: number) => [0x18, ...little(ram - 0x2258), small(value)]
export const byteEquals = (ram: number, value: number) =>
  [0x07, ...little(ram - 0x2258), 0x29, small(value) & 0x7F, 0xA2]

export const showText = (displayId: number) => [0x51, ...little(displayId)]
export const clearText = 0x55
export const nop = (count: number): number[] => Array(count).fill(0x4D)

// Event branches use a signed word relative to the end of the instruction.
export function branch(site: number, target: number, prefix: number[] = [0x04]) {
  const distance = target - (site + prefix.length + 2)
  if (!Number.isInteger(distance) || distance < -32768 || distance > 32767 ||
      (site >>> 16) !== (target >>> 16)) throw Error("Event branch out of range")
  return [...prefix, ...little(distance & 0xFFFF)]
}
export const answer = (temporary: boolean, ramOffset: number) =>
  [temporary ? 0x1D : 0x1C, ...little(ramOffset), 0x30, 0xAC]
export const delay = (frames: number) => frames <= 255
  ? [0xA7, ...little(frames, 1)] : [0xA8, ...little(frames)]

// Opcode $BA uses the native spawn directory ($CEB55A), not a character record index.
export const spawnNpc = (id: number, x: number, y: number) =>
  [0xBA, ...little(id, 1), ...little(x, 1), ...little(y, 1)]
