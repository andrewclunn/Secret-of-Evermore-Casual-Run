import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { digest, usa } from "../src/rom.ts"
import { little } from "../src/patch.ts"
import { weapons, helmets, armwear } from "../baserom/combat/equipment.ts"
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

if (process.env.SOE_ROM) {
  const base = readFileSync(process.env.SOE_ROM)
  assert.equal(digest(base), usa.sha256)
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
