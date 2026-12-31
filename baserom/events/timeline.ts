import { call, end, setByte, setFlag, setWord } from "../../src/event.ts"
import { little, write } from "../../src/patch.ts"

// Names are grounded in the native flag reference and event entry/consumer
// scripts. Names describe observed roles, not newly tested gameplay changes.
// See docs/mappings.md#timeline-initialization.
export const timelineFlags = {
  windwalkerUnlocked: 0x423, verminatorDefeated: 0x428, camelliaCallBeads: 0x028,
  gaveAwayGauge: 0x424, gaveAwayWheel: 0x425, gaveAwayDiamondEyes: 0x426,
  throneRoomCutsceneStarted: 0x43E, stainedGlassEncounterCleared: 0x430,
  windwalkerLanding: 0x46B, tinkerBalconyTransition: 0x4BB,
  reactorHazardsDisabled: 0x472, controlCodesInitialized: 0x473,
  alarmRoomActivated: 0x474, storageRoomLight: 0x475, greenhouseLight: 0x476,
  secretBossRoomCleared: 0x477, titaniumVestClaimed: 0x488, oldReliableClaimed: 0x489,
  cutsceneFollowupPending: 0x4A5, saveRestorePending: 0x4B0,
  outroActive: 0x4CE, labCinematicAlternatePath: 0x4CF,
  inCredits: 0x4D0, queensKey: 0x064,
} as const
const flags = timelineFlags

export const timelineRam = {
  windwalkerSceneMode: 0x2355, // byte: native ordinary (1) / outro (2) presentation
  tinkerRocketStage: 0x2356,    // byte: Tinker / Ebon Keep fire-pit sequence
  parkedWindwalkerSite: 0x237B, // word: last recognized landing/parked site
  selectedWindwalkerSite: 0x237D, // word: landing target / current fire-pit selection
  omnitopiaSceneFlags: 0x22F8, // WORD: includes the next flag byte $22F9
  alarmRoomCode: [0x236D, 0x236F, 0x2371],
  secondControlCode: [0x2373, 0x2375, 0x2377],
} as const
export const windwalkerSite = {
  prehistoriaEast: 0, prehistoriaWest: 1, crustacia: 2, nobilia: 3, ebonKeep: 4,
} as const
const ram = timelineRam

// The two event bodies share most writes. Preserve their exact order and widths.
const initialFlags = [
  flags.windwalkerUnlocked, flags.verminatorDefeated, flags.throneRoomCutsceneStarted,
  flags.stainedGlassEncounterCleared, flags.camelliaCallBeads,
]
const clearedFlags = [
  flags.reactorHazardsDisabled, flags.controlCodesInitialized, flags.alarmRoomActivated,
  flags.storageRoomLight, flags.greenhouseLight, flags.secretBossRoomCleared,
  flags.titaniumVestClaimed, flags.oldReliableClaimed,
  flags.cutsceneFollowupPending, flags.saveRestorePending, flags.outroActive,
  flags.labCinematicAlternatePath, flags.inCredits,
]
const clearedWords = [ram.omnitopiaSceneFlags, ...ram.alarmRoomCode, ...ram.secondControlCode]

function initialize(address: number, alternate: boolean) {
  const site = (word: number) => alternate
    ? [0x18, ...little(word - 0x2258), 0x84, 0xFF, 0xFF]
    : setWord(word, windwalkerSite.ebonKeep)
  return write(address,
    ...initialFlags.flatMap(id => setFlag(id, true)),
    ...setWord(ram.tinkerRocketStage, 1),
    ...[flags.tinkerBalconyTransition, flags.gaveAwayGauge, flags.gaveAwayWheel, flags.gaveAwayDiamondEyes].flatMap(id => setFlag(id, false)),
    ...setFlag(flags.windwalkerLanding, !alternate),
    // Intentional byte preservation: the alternate word store also zeros the
    // adjacent Tinker stage. Do not harmonize these paths without gameplay QA.
    ...(alternate ? setWord(ram.windwalkerSceneMode, 0) : setByte(ram.windwalkerSceneMode, 1)),
    ...site(ram.parkedWindwalkerSite), ...site(ram.selectedWindwalkerSite),
    ...clearedFlags.flatMap(id => setFlag(id, false)),
    ...clearedWords.flatMap(address => setWord(address, 0)),
    end)
}

export default [
  // Called by the shared Pyramid latch reset at $FA8240.
  write(0xFC8000, ...setFlag(flags.queensKey, false), ...setWord(0x252F, 0),
    ...[0x234F, 0x2351, 0x2352, 0x2353, 0x2354].flatMap(ram => setByte(ram, 0)), end),
  // Historical alternate body; the v1.02 repair superseded the older entry-hook
  // approach. No direct current event call to this alternate has been found.
  initialize(0xFC801E, true),
  // Called explicitly after Mungola completion at $DA879A.
  initialize(0xFD8000, false),

  // Native entry point
  write(0xDA879A, ...call(0xFD8000)),
]
