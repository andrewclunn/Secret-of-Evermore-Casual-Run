import { createHash } from "node:crypto"
import type { Patch } from "./patch.ts"

export const usa = {
  start: 0xc00000, size: 0x300000, expanded: 0x400000, checksum: 0xffdc,
  sha256: "17c864a76d498feb6479eee8e7d6807b951c66225033228622bb66754baab1db"
}
export const digest = (data: Uint8Array) => createHash("sha256").update(data).digest("hex")
export type Module = { name: string, patches: Patch[] }

export function link(modules: Module[]) {
  const layout = modules.flatMap(({name, patches}) => patches.map(({address, data}) =>
    ({name, address, data, offset: address - usa.start}))).sort((a,b) => a.address - b.address)
  let end = 0
  let previous = ""
  for (const {name, address, offset, data} of layout) {
    const site = name + " $" + address.toString(16).toUpperCase()
    if (!Number.isInteger(offset) || offset < 0 || offset + data.length > usa.expanded)
      throw Error("Outside HiROM: " + site)
    if (!data.length || data.some(b => !Number.isInteger(b) || b < 0 || b > 255))
      throw Error("Invalid bytes at " + site)
    if (offset < end) throw Error(site + " overlaps " + previous)
    end = offset + data.length
    if (offset < usa.checksum + 4 && end > usa.checksum) throw Error(site + " overlaps checksum")
    previous = site
  }
  return layout
}

export function build(base: Buffer, layout: ReturnType<typeof link>) {
  if (base.length !== usa.size || digest(base) !== usa.sha256)
    throw Error("Expected clean unheadered US ROM, SHA-256 " + usa.sha256)
  const rom = Buffer.alloc(usa.expanded)
  base.copy(rom)
  for (const {offset, data} of layout) rom.set(data, offset)
  rom.writeUInt32LE(0xffff, usa.checksum)
  const sum = rom.reduce((total, byte) => total + byte, 0) & 0xffff
  rom.writeUInt16LE(sum ^ 0xffff, usa.checksum)
  rom.writeUInt16LE(sum, usa.checksum + 2)
  return rom
}

// Match the release writer's contiguous runs, zero extension and explicit EOF size.
export function ips(base: Buffer, rom: Buffer) {
  if (rom.length > 0x400000) throw Error("IPS writer limited to 4 MiB")
  const parts: Buffer[] = [Buffer.from("PATCH")]
  const changed = (i: number) => rom[i] !== (base[i] ?? 0)
  for (let i = 0; i < rom.length;) {
    if (!changed(i)) { i++; continue }
    const start = i
    while (i < rom.length && i - start < 65535 && changed(i)) i++
    const header = Buffer.alloc(5)
    header.writeUIntBE(start, 0, 3)
    header.writeUInt16BE(i - start, 3)
    parts.push(header, rom.subarray(start, i))
  }
  const footer = Buffer.alloc(6)
  footer.write("EOF")
  footer.writeUIntBE(rom.length, 3, 3)
  return Buffer.concat([...parts, footer])
}
