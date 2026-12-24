import { packSmall } from "../src/mode3.ts"
import assert from "node:assert/strict"
import test from "node:test"
import modules from "../baserom/index.ts"
import { build, ips, link, usa } from "../src/rom.ts"
import { op } from "../src/cpu.ts"
import { pointer } from "../src/event.ts"
import { hex, line, repeat, write } from "../src/patch.ts"
import { table, textPointer } from "../src/text.ts"

test("all modules link without collisions and relocations use the original base", () => {
  const base = Buffer.alloc(usa.size)
  packSmall(Buffer.alloc(2016), 0x485).copy(base, 0x1CFAD3)
  base[0x1ed92b] = 0xab
  const layout = link(modules(base))
  assert.equal(layout.find(p => p.address === 0xf011bb)?.data[0], 0xab)
  assert.throws(() => build(base, layout), /clean unheadered/)
})

test("reject overlaps, header writes, invalid bytes and out-of-range addresses", () => {
  const check = (...patches: ReturnType<typeof write>[]) => link([{ name: "test", patches }])
  assert.throws(() => check(write(0xc00001, 1), write(0xc00000, 1, 2)), /overlaps/)
  assert.throws(() => check(write(0xc0ffdb, 1, 2)), /checksum/)
  assert.throws(() => check(write(0xc00000, 256)), /Invalid bytes/)
  assert.throws(() => check(write(0xffffff, 1, 2)), /Outside/)
  assert.throws(() => check(write(0x7e0000, 0)), /Outside/)
  assert.throws(() => hex("FF 1X"))
  assert.deepEqual(repeat(0xc00000, 2, 2, 4).map(p => p.address), [0xc00000, 0xc00002])
})

test("event and text pointers use different half-banks", () => {
  assert.deepEqual(pointer(0xfce680), [0x80, 0x66, 0x15])
  assert.deepEqual(table(0x2fd1, 0xfd0240), write(0xd1ffd1, 0x40, 0x82, 0x1e))
  assert.throws(() => textPointer(0xfce680))
  assert.throws(() => pointer(0xfd0240))
  assert.deepEqual(line(0xf00000, 2, "A\x86").data, [65, 134])
  assert.throws(() => line(0xf00000, 2, "abc"))
  assert.throws(() => line(0xf00000, 1, "…"))
})

test("65816 operand widths and signed relative branches", () => {
  assert.deepEqual(op(0xfc9000, "LDA_imm", 1).data, [0xa9, 1, 0])
  assert.deepEqual(op(0xfc9000, "BNE", 0xfc8ffe).data, [0xd0, 0xfc])
  assert.throws(() => op(0xfc9000, "BRA", 0xfc9082))
  assert.throws(() => op(0xfc9000, "JSR", 0xfd9000))
  assert.throws(() => op(0xfc9000, "LDA_dp", 0x100))
})

test("IPS splits long runs and retains trailing zero expansion", () => {
  const target = Buffer.alloc(65540)
  target.fill(1, 1, 65538)
  const patch = ips(Buffer.alloc(2), target)
  assert.equal(patch.toString("ascii", 0, 5), "PATCH")
  assert.equal(patch.readUIntBE(5, 3), 1)
  assert.equal(patch.readUInt16BE(8), 65535)
  assert.equal(patch.readUIntBE(65545, 3), 65536)
  assert.equal(patch.readUInt16BE(65548), 2)
  assert.equal(patch.subarray(-6, -3).toString(), "EOF")
  assert.equal(patch.readUIntBE(patch.length - 3, 3), target.length)
})
