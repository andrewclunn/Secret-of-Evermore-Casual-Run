import type { Module } from "../src/rom.ts"
import { relocations } from "./maps/relocations.ts"
import controlsMultiplayer from "./controls/multiplayer.ts"
import controlsRunning from "./controls/running.ts"
import dialogueBankF1 from "./dialogue/bank-F1.ts"
import dialogueBankF2 from "./dialogue/bank-F2.ts"
import dialogueBankF3 from "./dialogue/bank-F3.ts"
import dialogueBankF4 from "./dialogue/bank-F4.ts"
import dialogueBankF5 from "./dialogue/bank-F5.ts"
import dialogueBankF6 from "./dialogue/bank-F6.ts"
import dialogueBankF7 from "./dialogue/bank-F7.ts"
import dialogueBankF8 from "./dialogue/bank-F8.ts"
import dialogueBankF9 from "./dialogue/bank-F9.ts"
import dialogueBankFA from "./dialogue/bank-FA.ts"
import dialogueBankFB from "./dialogue/bank-FB.ts"
import dialogueBankFD from "./dialogue/bank-FD.ts"
import dialogueBankFE from "./dialogue/bank-FE.ts"
import dialogueBankFF from "./dialogue/bank-FF.ts"
import dogForm from "./dog/form.ts"
import dogGrowth from "./dog/growth.ts"
import dogSniff from "./dog/sniff.ts"
import engineHooks from "./engine/hooks.ts"
import engineMenuAndCombat from "./engine/menu-and-combat.ts"
import engineOther from "./engine/other.ts"
import engineProgressionAndText from "./engine/progression-and-text.ts"
import engineSystem from "./engine/system.ts"
import eventsArena from "./events/arena.ts"
import eventsBankD2 from "./events/bank-D2.ts"
import eventsBankD3 from "./events/bank-D3.ts"
import eventsBankD4 from "./events/bank-D4.ts"
import eventsBankD5 from "./events/bank-D5.ts"
import eventsBankD6 from "./events/bank-D6.ts"
import eventsBankD7 from "./events/bank-D7.ts"
import eventsBankD8 from "./events/bank-D8.ts"
import eventsBankD9 from "./events/bank-D9.ts"
import eventsBankDA from "./events/bank-DA.ts"
import eventsBankDB from "./events/bank-DB.ts"
import eventsBlimp from "./events/blimp.ts"
import eventsRewards from "./events/rewards.ts"
import expansionBankF0 from "./expansion/bank-F0.ts"
import expansionBankF1 from "./expansion/bank-F1.ts"
import expansionBankF4 from "./expansion/bank-F4.ts"
import expansionBankF5 from "./expansion/bank-F5.ts"
import expansionBankF6 from "./expansion/bank-F6.ts"
import expansionBankF7 from "./expansion/bank-F7.ts"
import expansionBankF9 from "./expansion/bank-F9.ts"
import expansionBankFA from "./expansion/bank-FA.ts"
import expansionBankFB from "./expansion/bank-FB.ts"
import expansionBankFC from "./expansion/bank-FC.ts"
import expansionBankFD from "./expansion/bank-FD.ts"
import expansionBankFE from "./expansion/bank-FE.ts"
import expansionBankFF from "./expansion/bank-FF.ts"
import expansionStrideF7 from "./expansion/stride-F7.ts"
import expansionWhiteCastleTail from "./expansion/white-castle-tail.ts"
import expansionWordsFF from "./expansion/words-FF.ts"
import graphicsPortraitsAndPalettes from "./graphics/portraits-and-palettes.ts"
import mapsMarket from "./maps/market.ts"
import mapsPyramid from "./maps/pyramid.ts"
import mapsWhiteCastle from "./maps/white-castle.ts"
import menuDescriptions from "./menu/descriptions.ts"
import progressionExperience from "./progression/experience.ts"
import pyramidDoors from "./pyramid/doors.ts"
import pyramidTransitions from "./pyramid/transitions.ts"
import reflectionActors from "./reflection/actors.ts"

export default function modules(base: Buffer): Module[] {
  return [
    { name: "maps/relocations", patches: relocations(base) },
    { name: "controls/multiplayer", patches: controlsMultiplayer },
    { name: "controls/running", patches: controlsRunning },
    { name: "dialogue/bank-F1", patches: dialogueBankF1 },
    { name: "dialogue/bank-F2", patches: dialogueBankF2 },
    { name: "dialogue/bank-F3", patches: dialogueBankF3 },
    { name: "dialogue/bank-F4", patches: dialogueBankF4 },
    { name: "dialogue/bank-F5", patches: dialogueBankF5 },
    { name: "dialogue/bank-F6", patches: dialogueBankF6 },
    { name: "dialogue/bank-F7", patches: dialogueBankF7 },
    { name: "dialogue/bank-F8", patches: dialogueBankF8 },
    { name: "dialogue/bank-F9", patches: dialogueBankF9 },
    { name: "dialogue/bank-FA", patches: dialogueBankFA },
    { name: "dialogue/bank-FB", patches: dialogueBankFB },
    { name: "dialogue/bank-FD", patches: dialogueBankFD },
    { name: "dialogue/bank-FE", patches: dialogueBankFE },
    { name: "dialogue/bank-FF", patches: dialogueBankFF },
    { name: "dog/form", patches: dogForm },
    { name: "dog/growth", patches: dogGrowth },
    { name: "dog/sniff", patches: dogSniff },
    { name: "engine/hooks", patches: engineHooks },
    { name: "engine/menu-and-combat", patches: engineMenuAndCombat },
    { name: "engine/other", patches: engineOther },
    { name: "engine/progression-and-text", patches: engineProgressionAndText },
    { name: "engine/system", patches: engineSystem },
    { name: "events/arena", patches: eventsArena },
    { name: "events/bank-D2", patches: eventsBankD2 },
    { name: "events/bank-D3", patches: eventsBankD3 },
    { name: "events/bank-D4", patches: eventsBankD4 },
    { name: "events/bank-D5", patches: eventsBankD5 },
    { name: "events/bank-D6", patches: eventsBankD6 },
    { name: "events/bank-D7", patches: eventsBankD7 },
    { name: "events/bank-D8", patches: eventsBankD8 },
    { name: "events/bank-D9", patches: eventsBankD9 },
    { name: "events/bank-DA", patches: eventsBankDA },
    { name: "events/bank-DB", patches: eventsBankDB },
    { name: "events/blimp", patches: eventsBlimp },
    { name: "events/rewards", patches: eventsRewards },
    { name: "expansion/bank-F0", patches: expansionBankF0 },
    { name: "expansion/bank-F1", patches: expansionBankF1 },
    { name: "expansion/bank-F4", patches: expansionBankF4 },
    { name: "expansion/bank-F5", patches: expansionBankF5 },
    { name: "expansion/bank-F6", patches: expansionBankF6 },
    { name: "expansion/bank-F7", patches: expansionBankF7 },
    { name: "expansion/bank-F9", patches: expansionBankF9 },
    { name: "expansion/bank-FA", patches: expansionBankFA },
    { name: "expansion/bank-FB", patches: expansionBankFB },
    { name: "expansion/bank-FC", patches: expansionBankFC },
    { name: "expansion/bank-FD", patches: expansionBankFD },
    { name: "expansion/bank-FE", patches: expansionBankFE },
    { name: "expansion/bank-FF", patches: expansionBankFF },
    { name: "expansion/stride-F7", patches: expansionStrideF7 },
    { name: "expansion/white-castle-tail", patches: expansionWhiteCastleTail },
    { name: "expansion/words-FF", patches: expansionWordsFF },
    { name: "graphics/portraits-and-palettes", patches: graphicsPortraitsAndPalettes },
    { name: "maps/market", patches: mapsMarket },
    { name: "maps/pyramid", patches: mapsPyramid },
    { name: "maps/white-castle", patches: mapsWhiteCastle },
    { name: "menu/descriptions", patches: menuDescriptions },
    { name: "progression/experience", patches: progressionExperience },
    { name: "pyramid/doors", patches: pyramidDoors },
    { name: "pyramid/transitions", patches: pyramidTransitions },
    { name: "reflection/actors", patches: reflectionActors },
  ]
}
