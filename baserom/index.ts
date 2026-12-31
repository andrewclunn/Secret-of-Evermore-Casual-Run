import type { Module } from "../src/rom.ts"
import { relocations } from "./maps/relocations.ts"
import combatBonuses from "./combat/bonuses.ts"
import combatCharacters from "./combat/characters.ts"
import combatEquipment from "./combat/equipment.ts"
import combatFormulaPower from "./combat/formula-power.ts"
import combatHealing from "./combat/healing.ts"
import combatLoot from "./combat/loot.ts"
import combatRemains from "./combat/remains.ts"
import combatWeaponActions from "./combat/weapon-actions.ts"
import controlsActorSelection from "./controls/actor-selection.ts"
import controlsButtons from "./controls/buttons.ts"
import controlsCharge from "./controls/charge.ts"
import controlsMenuInput from "./controls/menu-input.ts"
import controlsMultiplayer from "./controls/multiplayer.ts"
import controlsNativeInput from "./controls/native-input.ts"
import controlsRings from "./controls/rings.ts"
import controlsRunning from "./controls/running.ts"
import controlsStamina from "./controls/stamina.ts"
import dialogueAlternateBank from "./dialogue/alternate-bank.ts"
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
import dialogueFinalScenes from "./dialogue/final-scenes.ts"
import dialogueInlineWindows from "./dialogue/inline-windows.ts"
import dialogueNativeOffers from "./dialogue/native-offers.ts"
import dialogueSites from "./dialogue/sites.ts"
import dialogueWindowChecks from "./dialogue/window-checks.ts"
import dialogueWindowFragments from "./dialogue/window-fragments.ts"
import dialogueWindowHandler from "./dialogue/window-handler.ts"
import dialogueWindows from "./dialogue/windows.ts"
import dogForm from "./dog/form.ts"
import dogGrowth from "./dog/growth.ts"
import dogSniff from "./dog/sniff.ts"
import engineHooks from "./engine/hooks.ts"
import engineMenuAndCombat from "./engine/menu-and-combat.ts"
import engineNativeCalls from "./engine/native-calls.ts"
import engineSystem from "./engine/system.ts"
import engineAudio from "./engine/audio.ts"
import eventsArena from "./events/arena.ts"
import eventsBeadShop from "./events/bead-shop.ts"
import eventsBlimp from "./events/blimp.ts"
import eventsBookcase from "./events/bookcase.ts"
import eventsDiamondEyes from "./events/diamond-eyes.ts"
import eventsInventoryLimits from "./events/inventory-limits.ts"
import eventsMansionExterior from "./events/mansion-exterior.ts"
import eventsNativeScenes from "./events/native-scenes.ts"
import eventsNewGamePlus from "./events/new-game-plus.ts"
import eventsPickups from "./events/pickups.ts"
import eventsPrices from "./events/prices.ts"
import eventsProfessor from "./events/professor.ts"
import eventsRewards from "./events/rewards.ts"
import eventsSavePoints from "./events/save-points.ts"
import eventsSceneVariants from "./events/scene-variants.ts"
import eventsTimeline from "./events/timeline.ts"
import expansionStrideF7 from "./expansion/stride-F7.ts"
import graphicsMapPalettes from "./graphics/map-palettes.ts"
import graphicsEquipmentIcon from "./graphics/equipment-icon.ts"
import graphicsPortraitsAndPalettes from "./graphics/portraits-and-palettes.ts"
import graphicsRetiredDspRaster from "./graphics/raster.ts"
import graphicsWindwalker from "./graphics/windwalker.ts"
import graphicsTiles from "./graphics/tiles.ts"
import mapsMarket from "./maps/market.ts"
import mapsMetroplex from "./maps/metroplex.ts"
import mapsPyramid from "./maps/pyramid.ts"
import mapsWhiteCastle from "./maps/white-castle.ts"
import menuDescriptions from "./menu/descriptions.ts"
import menuOptions from "./menu/options.ts"
import menuPrompts from "./menu/prompts.ts"
import progressionAlchemy from "./progression/alchemy.ts"
import progressionExperience from "./progression/experience.ts"
import progressionStats from "./progression/stats.ts"
import progressionWeaponExperience from "./progression/weapon-experience.ts"
import pyramidDoors from "./pyramid/doors.ts"
import pyramidPanels from "./pyramid/panels.ts"
import pyramidTransitions from "./pyramid/transitions.ts"
import reflectionActors from "./reflection/actors.ts"
import reflectionRecordReads from "./reflection/record-reads.ts"

export default function modules(base: Buffer): Module[] {
  return [
    { name: "maps/relocations", patches: relocations(base) },
    { name: "combat/bonuses", patches: combatBonuses },
    { name: "combat/characters", patches: combatCharacters },
    { name: "combat/equipment", patches: combatEquipment },
    { name: "combat/formula-power", patches: combatFormulaPower },
    { name: "combat/healing", patches: combatHealing },
    { name: "combat/loot", patches: combatLoot },
    { name: "combat/remains", patches: combatRemains },
    { name: "combat/weapon-actions", patches: combatWeaponActions },
    { name: "controls/actor-selection", patches: controlsActorSelection },
    { name: "controls/buttons", patches: controlsButtons },
    { name: "controls/charge", patches: controlsCharge },
    { name: "controls/menu-input", patches: controlsMenuInput },
    { name: "controls/multiplayer", patches: controlsMultiplayer },
    { name: "controls/native-input", patches: controlsNativeInput },
    { name: "controls/rings", patches: controlsRings },
    { name: "controls/running", patches: controlsRunning },
    { name: "controls/stamina", patches: controlsStamina },
    { name: "dialogue/alternate-bank", patches: dialogueAlternateBank },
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
    { name: "dialogue/final-scenes", patches: dialogueFinalScenes },
    { name: "dialogue/inline-windows", patches: dialogueInlineWindows },
    { name: "dialogue/native-offers", patches: dialogueNativeOffers },
    { name: "dialogue/sites", patches: dialogueSites },
    { name: "dialogue/window-checks", patches: dialogueWindowChecks },
    { name: "dialogue/window-fragments", patches: dialogueWindowFragments },
    { name: "dialogue/window-handler", patches: dialogueWindowHandler },
    { name: "dialogue/windows", patches: dialogueWindows },
    { name: "dog/form", patches: dogForm },
    { name: "dog/growth", patches: dogGrowth },
    { name: "dog/sniff", patches: dogSniff },
    { name: "engine/hooks", patches: engineHooks },
    { name: "engine/menu-and-combat", patches: engineMenuAndCombat },
    { name: "engine/native-calls", patches: engineNativeCalls },
    { name: "engine/system", patches: engineSystem },
    { name: "engine/audio", patches: engineAudio },
    { name: "events/arena", patches: eventsArena },
    { name: "events/bead-shop", patches: eventsBeadShop },
    { name: "events/blimp", patches: eventsBlimp },
    { name: "events/bookcase", patches: eventsBookcase },
    { name: "events/diamond-eyes", patches: eventsDiamondEyes },
    { name: "events/inventory-limits", patches: eventsInventoryLimits },
    { name: "events/mansion-exterior", patches: eventsMansionExterior },
    { name: "events/native-scenes", patches: eventsNativeScenes },
    { name: "events/new-game-plus", patches: eventsNewGamePlus },
    { name: "events/pickups", patches: eventsPickups },
    { name: "events/prices", patches: eventsPrices },
    { name: "events/professor", patches: eventsProfessor },
    { name: "events/rewards", patches: eventsRewards },
    { name: "events/save-points", patches: eventsSavePoints },
    { name: "events/scene-variants", patches: eventsSceneVariants },
    { name: "events/timeline", patches: eventsTimeline },
    { name: "expansion/stride-F7", patches: expansionStrideF7 },
    { name: "graphics/equipment-icon", patches: graphicsEquipmentIcon },
    { name: "graphics/map-palettes", patches: graphicsMapPalettes },
    { name: "graphics/portraits-and-palettes", patches: graphicsPortraitsAndPalettes },
    { name: "graphics/retired-dsp-raster", patches: graphicsRetiredDspRaster },
    { name: "graphics/windwalker", patches: graphicsWindwalker },
    { name: "graphics/tiles", patches: graphicsTiles },
    { name: "maps/market", patches: mapsMarket },
    { name: "maps/metroplex", patches: mapsMetroplex },
    { name: "maps/pyramid", patches: mapsPyramid },
    { name: "maps/white-castle", patches: mapsWhiteCastle },
    { name: "menu/descriptions", patches: menuDescriptions },
    { name: "menu/options", patches: menuOptions },
    { name: "menu/prompts", patches: menuPrompts },
    { name: "progression/alchemy", patches: progressionAlchemy },
    { name: "progression/experience", patches: progressionExperience },
    { name: "progression/stats", patches: progressionStats },
    { name: "progression/weapon-experience", patches: progressionWeaponExperience },
    { name: "pyramid/doors", patches: pyramidDoors },
    { name: "pyramid/panels", patches: pyramidPanels },
    { name: "pyramid/transitions", patches: pyramidTransitions },
    { name: "reflection/actors", patches: reflectionActors },
    { name: "reflection/record-reads", patches: reflectionRecordReads },
  ]
}
