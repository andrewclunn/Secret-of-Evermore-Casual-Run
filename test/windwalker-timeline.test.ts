import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import modules from "../baserom/index.ts"
import { build, link } from "../src/rom.ts"
import { setFlag, setByte, setWord, ifClear, branch, call } from "../src/event.ts"
import windwalker, { nativeFlight, worldMapObj, minimapVisible } from "../baserom/graphics/windwalker.ts"
import retired from "../baserom/graphics/raster.ts"
import timeline, { timelineFlags as flags, timelineRam as ram, windwalkerSite } from "../baserom/events/timeline.ts"

test("retired DSP payloads are separate from active minimap setup and data-pointer patches", () => {
  assert.deepEqual(retired.map(p => [p.address, p.data.length]), [
    [0xF7EC00, 0x13C], [0xF7EE00, 0x26], [0xF7EF00, 0x13],
  ])
  assert.equal(worldMapObj.size, 0x800)
  assert.equal(minimapVisible, 0x0B1D)
  assert.deepEqual(windwalker.map(p => p.address), [0xC0BEB7, nativeFlight.setupCall, nativeFlight.setupWrapper])
  assert.deepEqual(windwalker[1].data, [0x22, 0x40, 0xEF, 0xF7])
  assert.equal(Buffer.from(windwalker[2].data).toString("hex"), "22858f8008c22048a901008d1d0b68286b")
})

test("named timeline reset fields retain original order, widths and values", () => {
  const alternate = Buffer.from(timeline.find(p => p.address === 0xFC801E)!.data)
  const active = Buffer.from(timeline.find(p => p.address === 0xFD8000)!.data)
  const clear = [flags.reactorHazardsDisabled, flags.controlCodesInitialized, flags.alarmRoomActivated,
    flags.storageRoomLight, flags.greenhouseLight, flags.secretBossRoomCleared, flags.titaniumVestClaimed, flags.oldReliableClaimed,
    flags.cutsceneFollowupPending, flags.saveRestorePending, flags.outroActive, flags.labCinematicAlternatePath, flags.inCredits]
  for (const body of [alternate, active]) {
    assert.notEqual(body.indexOf(Buffer.from(clear.flatMap(flag => setFlag(flag, false)))), -1)
    for (const word of [ram.omnitopiaSceneFlags, ...ram.alarmRoomCode, ...ram.secondControlCode])
      assert.notEqual(body.indexOf(Buffer.from(setWord(word, 0))), -1)
  }
  assert.notEqual(active.indexOf(Buffer.from([
    ...setFlag(flags.windwalkerLanding, true), ...setByte(ram.windwalkerSceneMode, 1),
    ...setWord(ram.parkedWindwalkerSite, windwalkerSite.ebonKeep),
    ...setWord(ram.selectedWindwalkerSite, windwalkerSite.ebonKeep),
  ])), -1)
  assert.notEqual(alternate.indexOf(Buffer.from([
    ...setFlag(flags.windwalkerLanding, false), ...setWord(ram.windwalkerSceneMode, 0),
    0x18, 0x23, 1, 0x84, 0xFF, 0xFF, 0x18, 0x25, 1, 0x84, 0xFF, 0xFF,
  ])), -1)
  assert.equal(ram.tinkerRocketStage, ram.windwalkerSceneMode + 1)
  assert.deepEqual(timeline.find(p => p.address === 0xDA879A)!.data, call(0xFD8000))
})

if (process.env.SOE_ROM) {
  const base = readFileSync(process.env.SOE_ROM)
  const get = (rom: Buffer, address: number, count: number) =>
    rom.subarray(address - 0xC00000, address - 0xC00000 + count)
  const check = (rom: Buffer, address: number, hex: string) =>
    assert.equal(get(rom, address, hex.length / 2).toString("hex"), hex)

  test("native flight rollback and toggle survive the build; minimap copies the clean OBJ source", () => {
    const rom = build(base, link(modules(base)))
    // Native code restored in v1.29, not just the absence of the old JMLs.
    for (const [address, hex] of [
      [nativeFlight.cartridgeType, "02"],
      [nativeFlight.raster, "a5bb38e9400029ff0085bd"],
      [nativeFlight.yaw, "adb014186db2148db014186980002900ffeb85bb"],
      ...nativeFlight.minimapReads.map(address => [address, "ad1d0b"]),
      ...nativeFlight.minimapToggles.map(address => [address, "ad1d0b4901008d1d0b"]),
    ] as [number, string][]) {
      check(base, address, hex)
      check(rom, address, hex)
    }
    check(base, nativeFlight.setupCall, "22858f80")
    check(rom, nativeFlight.setupCall, "2240eff7")
    check(rom, 0xC0BEB7, "a200808626a9f68528a2006c862ea20008c23022508680")
    assert.deepEqual(get(rom, worldMapObj.destination, worldMapObj.size), get(base, worldMapObj.source, worldMapObj.size))
    assert.notDeepEqual(get(rom, worldMapObj.source, worldMapObj.size), get(base, worldMapObj.source, worldMapObj.size))
    // Bounded direct long-target scan, including mirrors; historical helper
    // internally jumps to the retired generator, but no native call enters it.
    for (const [entry, expected] of [[0xEC00, [0xF7EF0F]], [0xEE00, []], [0xEF00, []]] as const) {
      const hits: number[] = []
      for (const bank of [0xF7, 0xB7, 0x77, 0x37]) for (const op of [0x22, 0x5C]) {
        const pattern = Buffer.from([op, entry & 0xFF, entry >>> 8, bank])
        for (let offset = rom.indexOf(pattern); offset !== -1; offset = rom.indexOf(pattern, offset + 1))
          hits.push(0xC00000 + offset)
      }
      assert.deepEqual(hits, expected)
    }
  })

  test("native scene and save-restore paths support the last four timeline flag names", () => {
    const flagWrite = (address: number, flag: number, value: boolean) =>
      assert.deepEqual([...get(base, address, 4)], setFlag(flag, value))
    for (const address of [0xD2F02B, 0xD4DA76, 0xD8E628, 0xD9E417])
      flagWrite(address, flags.cutsceneFollowupPending, true)
    for (const address of [0xD4C8A4, 0xD5CB76, 0xD8E861, 0xDBC715])
      flagWrite(address, flags.cutsceneFollowupPending, false)
    assert.deepEqual([...get(base, 0xD5CB6F, 6)], ifClear(flags.cutsceneFollowupPending, 25))
    assert.deepEqual([...get(base, 0xD8E85B, 6)], ifClear(flags.cutsceneFollowupPending, 8))

    // SRAM -> WRAM flag block, followed by the native restore-pending bit.
    check(base, 0xCDB705, "8a1869f7018d1243a958228d8121e220a9308d1443a9808d1143a092008c1543a97e8d8321a9008d1043a9028d0b42")
    const byte = 0x2258 + (flags.saveRestorePending >>> 3)
    const mask = 1 << (flags.saveRestorePending & 7)
    assert.deepEqual([byte, mask], [0x22EE, 1])
    check(base, 0xCDB7CA, "a901000fee227e8fee227e6b")
    check(base, 0xCCCEEF, "adee2229feff8dee22")
    for (const [address, distance] of [[0xD4E295, 16], [0xDBDD7E, 44]]) {
      assert.deepEqual([...get(base, address, 6)], ifClear(flags.saveRestorePending, distance))
      flagWrite(address + 6, flags.saveRestorePending, false)
    }

    flagWrite(0xDBB4E6, flags.outroActive, true)
    check(base, 0xDBB4EA, "2209255900")
    assert.deepEqual([...get(base, 0xDBDCDC, 6)], ifClear(flags.outroActive, 156))
    flagWrite(0xD2D0DC, flags.outroActive, false)
    flagWrite(0xD2D0E0, flags.inCredits, true)
    flagWrite(0xD2E428, flags.labCinematicAlternatePath, true)
    flagWrite(0xDBD836, flags.labCinematicAlternatePath, true)
    const ifSet = (address: number, target: number) =>
      branch(address, target, [0x08, 0x85, flags.labCinematicAlternatePath & 255, flags.labCinematicAlternatePath >>> 8])
    assert.deepEqual([...get(base, 0xDBDCE6, 6)], ifSet(0xDBDCE6, 0xDBDD73))
    assert.deepEqual([...get(base, 0xDBD074, 6)], ifSet(0xDBD074, 0xDBD840))
  })

  test("native event producers support the recovered timeline flag and RAM names", () => {
    for (const [address, flag] of [
      [0xD8EFF5, flags.throneRoomCutsceneStarted], [0xD98221, flags.stainedGlassEncounterCleared],
      [0xD986B8, flags.tinkerBalconyTransition], [0xDBBAC0, flags.reactorHazardsDisabled],
      [0xDB9CD4, flags.controlCodesInitialized], [0xDB8364, flags.alarmRoomActivated],
      [0xDB8754, flags.greenhouseLight], [0xDB8C4E, flags.secretBossRoomCleared],
      [0xDB92BB, flags.titaniumVestClaimed], [0xDBBC58, flags.oldReliableClaimed],
    ]) assert.deepEqual([...get(base, address, 4)], setFlag(flag, true))
    for (const [address, word, value] of [
      [0xD3AF92, ram.selectedWindwalkerSite, windwalkerSite.prehistoriaEast],
      [0xD4889B, ram.selectedWindwalkerSite, windwalkerSite.prehistoriaWest],
      [0xD7C1AB, ram.parkedWindwalkerSite, windwalkerSite.crustacia],
      [0xD7C662, ram.parkedWindwalkerSite, windwalkerSite.nobilia],
      [0xDAD071, ram.parkedWindwalkerSite, windwalkerSite.ebonKeep],
    ]) assert.deepEqual([...get(base, address, 4)], setWord(word, value))
    for (const [address, word, value] of [
      [0xD98C9F, ram.windwalkerSceneMode, 1], [0xD7C595, ram.windwalkerSceneMode, 2],
      [0xD986C4, ram.tinkerRocketStage, 1], [0xDAC93F, ram.tinkerRocketStage, 2],
      [0xD98D8F, ram.tinkerRocketStage, 3], [0xDAD0D2, ram.tinkerRocketStage, 4],
    ]) assert.deepEqual([...get(base, address, 4)], setByte(word, value))
    check(base, 0xDBBA72, "088572040e00") // reactor flag bypasses damage
    check(base, 0xDB8765, Buffer.from(setFlag(flags.greenhouseLight, false)).toString("hex"))
    check(base, 0xDB92C5, "183901840b04") // Titanium Vest prize
    check(base, 0xDBBC62, "183901841704") // Old Reliable prize
    check(base, 0xD2DC2B, "182301882501") // selected site -> parked site
    const words = [...ram.alarmRoomCode, ...ram.secondControlCode]
    for (const [i, address] of words.entries()) {
      const offset = address - 0x2258
      assert.deepEqual([...get(base, 0xDB9CA4 + i * 8, 8)],
        [0x18, offset & 255, offset >>> 8, 0x33, 0x2B, 0x29, 0x31, 0x9A])
    }
    check(base, 0xDB8345, "090d05002908150122290d0700290817012228290d09002908190122a82f00")
    check(base, 0xDB8393, "090d050029081b0122290d070029081d012228290d090029081f0122a85700")
  })
}
