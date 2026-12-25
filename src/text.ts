import { little, write } from "./patch.ts"

// Display IDs are byte offsets. Uncompressed text occupies the lower half of
// each bank, unlike upper-half event scripts. Bit 23 is reserved for compression.
export function textPointer(cpu: number) {
  if (!Number.isInteger(cpu) || cpu < 0xc00000 || cpu > 0xffffff || (cpu & 0x8000))
    throw Error("Invalid text address " + cpu.toString(16))
  return little(((cpu >>> 16) - 0xc0) * 0x8000 + (cpu & 0x7fff), 3)
}

export function table(id: number, ...targets: number[]) {
  if (!Number.isInteger(id) || id < 0 || id + targets.length * 3 > 0x3000)
    throw Error("Outside text table")
  return write(0xd1d000 + id, ...targets.flatMap(textPointer))
}

// Keep the pointer and payload together. Capacity excludes the terminating NUL.
// Shorter edits zero-fill the old tail without moving adjacent messages.
export function message(id: number, address: number, capacity: number, text: string) {
  const bytes = Array.from(text, c => c.codePointAt(0)!)
  if (!Number.isInteger(capacity) || capacity < bytes.length ||
      (address & 0xffff) + capacity >= 0x8000 || bytes.some(b => b === 0 || b > 255))
    throw Error(`Invalid message $${id.toString(16)}: ${bytes.length} bytes, capacity ${capacity}`)
  return [table(id, address), write(address, ...bytes, ...Array(capacity + 1 - bytes.length).fill(0))]
}
