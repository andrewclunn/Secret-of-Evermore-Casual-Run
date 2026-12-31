import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { digest, usa } from "../src/rom.ts"
import { little } from "../src/patch.ts"
import { weapons, helmets, armwear } from "../baserom/combat/equipment.ts"
import audio, { envelopeBypass, spcAddress, spcDriver } from "../baserom/engine/audio.ts"
import jungle, { jungleColor, mapColorAddress } from "../baserom/graphics/map-palettes.ts"
import { suppressed } from "../baserom/engine/native-calls.ts"
import reads, { readers } from "../baserom/reflection/record-reads.ts"
import stamina from "../baserom/controls/stamina.ts"

const indexed = { load: 0xBF, compare: 0xDF, add: 0x7F, subtract: 0xFF, or: 0x1F }

test("all 59 actor reads restore flags on both paths and keep their operation", () => {
  assert.equal(readers.length, 59)
  readers.forEach(([site, entry, mode, field], i) => {
    assert.equal(entry, 0xFCB000 + 18 * i)
    assert.deepEqual(reads[2 * i], { address: site, data: [0x22, ...little(entry, 3)] })
    assert.deepEqual(reads[2 * i + 1], { address: entry, data: [
      0x08, 0xE0, 0, 0x7E, 0xF0, 6,
      0x28, indexed[mode], field, 0, 0x8E, 0x6B,
      0x28, indexed[mode] - 0x10, field, 0x7E, 0x30, 0x6B,
    ] })
  })
})

test("both gauge paths exit at the actor's own button test", () => {
  for (const [entry, input, buttons] of [[0xF00C00, 0x0EC6, 0x104], [0xF00C90, 0xFC, 0xFE]]) {
    const code = stamina.find(p => p.address === entry)!.data
    assert.deepEqual(code.slice(0, 3), [0xAD, ...little(input)])
    assert.deepEqual(code.slice(123), [0xAD, ...little(buttons), 0x89, 0, 0x0F, 0x6B])
    for (const branch of [6, 11, 16]) assert.equal(branch + 2 + code[branch + 1], 123)
  }
})

test("the audio patch uses an SPC700 relative branch within the boot-uploaded image", () => {
  assert.deepEqual(audio, [{ address: 0xC183DA, data: [0x2F, 0x51, 0xEA] }])
  assert.equal(spcAddress(envelopeBypass.site), 0xC183DA)
  assert.equal(spcAddress(envelopeBypass.resume), 0xC1842D)
  assert.equal(envelopeBypass.site + 2 + audio[0].data[1], envelopeBypass.resume)
  assert.throws(() => spcAddress(0x1EE0))
})

test("the palette edit preserves the low byte of family $92 color 6", () => {
  assert.equal(mapColorAddress(jungleColor.family, jungleColor.index), 0xDCD56E)
  assert.deepEqual(jungle, [{address: 0xDCD56F, data: [0x17]}])
  assert.throws(() => mapColorAddress(0x92, 16))
})

if (process.env.SOE_ROM) {
  const base = readFileSync(process.env.SOE_ROM)
  assert.equal(digest(base), usa.sha256)
  test("boot upload and US SPC700 command dispatch confirm native sound roles", () => {
    const romBytes = (a: number, hex: string) =>
      assert.equal(base.subarray(a - usa.start, a - usa.start + hex.length / 2).toString("hex"), hex)
    const aramBytes = (a: number, hex: string) => romBytes(spcAddress(a), hex)
    assert.equal(base.readUInt16LE(spcDriver.rom - usa.start - 4), spcDriver.size)
    assert.equal(base.readUInt16LE(spcDriver.rom - usa.start - 2), spcDriver.aram)
    romBytes(0xCC802D, "a2dc80a98100200e81")
    aramBytes(0x0B7A, "1f3d1e")
    aramBytes(0x1E3D + 0x04, "c20c")
    aramBytes(0x0CC2, "82088fffcd5f5c0d")
    aramBytes(0x1E3D + 0x30, "a71d")
    aramBytes(0x1DA7, "c54102cc42026f")
    aramBytes(0x07C0, "0818283848586878")
    aramBytes(envelopeBypass.site, "80a4f3")
    aramBytes(envelopeBypass.resume, "294752f5e007c4f2")
    for (const {sites, target, command} of suppressed) {
      if (target === 0x8C81FD)
        for (const site of sites) romBytes(site - 3, "a9" + command!.toString(16).padStart(2, "0") + "00")
      if (target === 0x8C82DC)
        for (const site of sites) romBytes(site - 3, "a91800")
    }
    romBytes(0xCC8422, "3d00")
    romBytes(0xCC8426, "0800")
    romBytes(0xD08000 + 0x3F * 2, "bc88f388")
    romBytes(0xCCB074, "a97025")
    romBytes(0xCCB224, "690008852e")
  })

  test("US maps select palette family $92 for eight explicit CGRAM rows", () => {
    assert.equal(base.readUInt16LE(mapColorAddress(0x92, 6) - usa.start), jungleColor.original)
    // $D09085 saves the cursor after both trigger lists; $D0D05C
    // loads 32-byte families into the palette buffer starting at row 1.
    assert.equal(base.subarray(0x10D060, 0x10D068).toString("hex"), "0a0a0a0a0a6922c3")
    const uses: [number, number][] = []
    for (let id = 0; id < 128; id++) {
      let cursor = base.readUIntLE(0x1FFDE7 + id * 4, 3) & 0x3FFFFF
      if (cursor === 0) continue
      cursor += 13
      cursor += 2 + base.readUInt16LE(cursor)
      cursor += 2 + base.readUInt16LE(cursor)
      const count = Math.min(base[cursor++], 7)
      for (let row = 1; row <= count; row++, cursor += 2)
        if (base.readUInt16LE(cursor) === 0x92) uses.push([id, row * 16 + jungleColor.index])
    }
    assert.deepEqual(uses, [
      [0x25, 0x46], [0x33, 0x66], [0x36, 0x76], [0x38, 0x36],
      [0x41, 0x66], [0x5C, 0x56], [0x66, 0x66], [0x69, 0x36],
    ])
  })

  test("equipment names and weapon addresses match US record pointers", () => {
    function pointer(pc: number) { return 0x40000 + base.readUInt16LE(pc) }
    function name(pc: number) {
      const start = pointer(pc)
      return base.toString("ascii", start, base.indexOf(0, start))
    }
    for (const [id, label] of weapons) {
      const record = pointer(0x43874 + id)
      assert.equal(record, 0x438E6 + (id / 2 - 1) * 36)
      assert.equal(name(record + 2), label)
    }
    assert.equal(pointer(0x4388E + 4), 0x43ADE)
    assert.equal(name(0x43ADE + 2), "Cryo-Blast")
    helmets.forEach(([label], i) => assert.equal(name(0x43B8E + 10 * i + 4), label))
    armwear.forEach(([label], i) => assert.equal(name(0x43C06 + 10 * i + 4), label))
  })
  test("native armor consumers read defense and comparison words separately", () => {
    const original = (site: number, hex: string) =>
      assert.equal(base.subarray(site - usa.start, site - usa.start + hex.length / 2).toString("hex"), hex)
    for (const site of [0xCF84BD, 0xCF84C7, 0xCF84D1, 0xCF8649])
      original(site, "7f0000c4")
    original(0xCF84ED, "6d410a8d410a")
    original(0xCF8665, "6d8b0a8d8b0a")
    original(0xCEA66B, "bf0200c4")
    original(0xCEA693, "bf9438c4aabf0200c4")
  })
  test("disabled calls and in-place actor reads match original US instructions", () => {
    function original(site: number) { return [...base.subarray(site - usa.start, site - usa.start + 4)] }
    for (const { sites, target } of suppressed)
      for (const site of sites) assert.deepEqual(original(site), [0x22, ...little(target, 3)])
    for (const [site, , mode, field] of readers) {
      if ([0xD082FE, 0xD08304, 0xD0830A].includes(site)) continue // moved by weapon-actions
      assert.deepEqual(original(site), [indexed[mode], field, 0, 0x8E], site.toString(16))
    }
  })
}
