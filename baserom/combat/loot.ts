import { little, write } from "../../src/patch.ts"

// Map names and native item IDs are documented in docs/mappings.md#enemy-loot.
export const ingredients = {
  wax: 0x0200,
  water: 0x0201,
  vinegar: 0x0202,
  roots: 0x0203,
  oil: 0x0204,
  mudPepper: 0x0205,
  mushroom: 0x0206,
  meteorite: 0x0207,
  limestone: 0x0208,
  iron: 0x0209,
  gunpowder: 0x020A,
  grease: 0x020B,
  feather: 0x020C,
  ethanol: 0x020D,
  dryIce: 0x020E,
  crystal: 0x020F,
  clay: 0x0210,
  brimstone: 0x0211,
  bone: 0x0212,
  atlasMedallion: 0x0213,
  ash: 0x0214,
  acorns: 0x0215,
} as const

// Prize ID, low byte of inventory counter (WRAM address), pickup display ID.
const generic = 0x001B
export const goods = {
  amulet: [0x0131, 0x2517, 0x17C7],
  bead: [0x0132, 0x2519, generic],
  ceramicPot: [0x0133, 0x251B, generic],
  chicken: [0x0134, 0x251D, generic],
  goldenJackal: [0x0135, 0x251F, generic],
  jeweledScarab: [0x0136, 0x2521, generic],
  limestoneTablet: [0x0137, 0x2523, generic],
  perfume: [0x0138, 0x2525, generic],
  rice: [0x0139, 0x2527, 0x15B1],
  spice: [0x013A, 0x2529, 0x15AE],
  spoon: [0x013B, 0x252B, generic],
  tapestry: [0x013C, 0x252D, generic],
} as const

type Reward = [map: number, currency: number, ingredient: keyof typeof ingredients, trade: keyof typeof goods]
export const rewards: Reward[] = [
  // Prehistoria
  [0x5C,   5, "water", "bead"], // Raptors
  [0x38,   5, "roots", "bead"], // South jungle / Start
  [0x5B,   7, "wax", "bead"], // East jungle
  [0x59,   7, "clay", "bead"], // Quick sand desert
  [0x41,  12, "roots", "spice"], // North jungle
  [0x67,  10, "oil", "spice"], // Bugmuck exterior
  [0x16,  10, "wax", "bead"], // BBM
  [0x17,  10, "ash", "spice"], // Bug room 2
  [0x27,  15, "ash", "spice"], // Mammoth Graveyard
  [0x66,  20, "water", "bead"], // West of swamp
  [0x65,  20, "oil", "spice"], // Swamp (main area)
  [0x69,  30, "clay", "perfume"], // Volcano path
  [0x3C,  15, "wax", "spice"], // Volcano Room 1
  [0x3B,  20, "ash", "perfume"], // Volcano Room 2
  [0x3D,  20, "water", "perfume"], // Pipe maze
  [0x3E,  20, "oil", "perfume"], // Side rooms of pipe maze
  [0x18,  10, "ash", "spice"], // Thraxx' room
  [0x01,  20, "oil", "perfume"], // Exterior of Blimp's Hut
  [0x3F,  30, "ash", "perfume"], // Volcano Boss Room
  // Antiqua
  [0x1B,  45, "limestone", "ceramicPot"], // Desert of Doom
  [0x05,  40, "vinegar", "ceramicPot"], // Between 'mids and halls
  [0x07,  40, "bone", "ceramicPot"], // West of Crustacia
  [0x4F,  75, "mudPepper", "limestoneTablet"], // East of Crustacia
  [0x6B,  70, "crystal", "limestoneTablet"], // Waterfall
  [0x06,  50, "limestone", "jeweledScarab"], // Outside of 'mids
  [0x55,  90, "bone", "limestoneTablet"], // 'mids bottom level (Dog start)
  [0x56,  90, "brimstone", "jeweledScarab"], // 'mids top level (Boy start)
  [0x64,  70, "vinegar", "limestoneTablet"], // Cave entrance under 'mids
  [0x57,  65, "bone", "jeweledScarab"], // 'mids basement level (Tiny)
  [0x2B,  65, "crystal", "limestoneTablet"], // Outside of halls
  [0x23,  50, "vinegar", "ceramicPot"], // Halls SW
  [0x24,  50, "brimstone", "limestoneTablet"], // Halls NW
  [0x28,  50, "limestone", "limestoneTablet"], // Halls Collapsing Bridge
  [0x2D,  50, "mudPepper", "jeweledScarab"], // Halls NE
  [0x4B,  70, "bone", "jeweledScarab"], // Oglin cave
  [0x6D,  70, "crystal", "jeweledScarab"], // Aquagoth Room
  [0x1D,  50, "limestone", "ceramicPot"], // Nobilia, Arena (Vigor Fight)
  [0x09,  75, "crystal", "jeweledScarab"], // Nobilia, Square during Aegis fight
  [0x2C,  50, "brimstone", "limestoneTablet"], // Halls SE
  [0x2A,  50, "brimstone", "limestoneTablet"], // Halls Boss Room
  [0x58,  90, "crystal", "jeweledScarab"], // 'mids boss room (Rimsala)
  // Gothica
  [0x76,  65, "feather", "tapestry"], // South of Ivor Tower (Gate)
  [0x79,  65, "mushroom", "tapestry"], // Ivor Tower Sewers
  [0x7A,  65, "ethanol", "tapestry"], // Ivor Tower Sewers Exterior (landing spot)
  [0x74,  85, "iron", "amulet"], // Ebon Keep and Ivory Tower dungeon + pipe room
  [0x19, 150, "grease", "goldenJackal"], // Chessboard
  [0x1A, 100, "iron", "tapestry"], // Below chessboard
  [0x22, 100, "mushroom", "goldenJackal"], // Dark Forest
  [0x20, 100, "acorns", "goldenJackal"], // Timberdrake room in forest
  [0x12,  75, "ethanol", "tapestry"], // Ebon Keep sewers
  [0x13,  75, "grease", "tapestry"], // Between Ebon Keep sewers, Dark Forest and Swamp
  [0x40,  90, "mushroom", "goldenJackal"], // Swamp south of Gomi's Tower
  [0x37, 125, "feather", "amulet"], // Gomi's Tower
  [0x5D,  75, "acorns", "tapestry"], // Ebon Keep Courtyard (South of Verm)
  [0x5E,  80, "iron", "amulet"], // Ebon Keep Front Room (Verm)
  [0x5F,  80, "grease", "amulet"], // Ebon Keep Verm side rooms
  [0x60,  80, "ethanol", "tapestry"], // Ebon Keep Storage Room
  [0x0F,  75, "acorns", "tapestry"], // Ebon Keep West Room (Naris)
  [0x10,  80, "iron", "goldenJackal"], // Ebon Keep Stained Glass Hallway
  [0x1F, 100, "mushroom", "goldenJackal"], // Doubles room in forest
  [0x77, 100, "iron", "tapestry"], // Ivor Tower Puppet Show / Mungola
  [0x78, 100, "acorns", "goldenJackal"], // Ivor Tower Queen's Room
  // Omnitopia
  [0x49, 200, "meteorite", "spoon"], // Junkyard (Landing spot)
  [0x7E, 250, "gunpowder", "spoon"], // Jail
  [0x48, 300, "atlasMedallion", "spoon"], // Metroplex tunnels (rimsalas, spheres)
  [0x43, 350, "atlasMedallion", "chicken"], // Control room
  [0x00, 350, "gunpowder", "chicken"], // Alarm room
  [0x47, 400, "meteorite", "rice"], // Storage room
  [0x42, 450, "dryIce", "chicken"], // Reactor room and Reactor control
  [0x44, 500, "dryIce", "rice"], // Greenhouse (dark or both?)
  [0x4A, 600, "meteorite", "rice"], // Final Boss Room
]

export const table = 0xF16100
export const stride = 8
export function encodeRewards(rows: Reward[]) {
  const seen = new Set<number>()
  const bytes = rows.flatMap(([map, cash, ingredient, trade]) => {
    if (!Number.isInteger(map) || map < 0 || map >= 128 || seen.has(map))
      throw Error("Invalid or duplicate reward map " + map)
    seen.add(map)
    return [...little(map), ...little(cash), ...little(ingredients[ingredient]), ...little(goods[trade][0])]
  })
  return write(table, ...bytes, 0xFF, 0xFF)
}

export default [encodeRewards(rewards)]
