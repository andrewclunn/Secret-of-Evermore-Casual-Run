import { little, write } from "../../src/patch.ts"

// See docs/mappings.md#characters for the record reader. Names identify
// the original US slot. Only the listed fields are replaced.
const fields = {
  namePointer: [0x00, 3],
  hp: [0x0F, 2],
  unknown11: [0x11, 2],
  attack: [0x19, 2],
  defense: [0x1B, 2],
  magicDefense: [0x1D, 2],
  evade: [0x1F, 2],
  hitRate: [0x21, 2],
  exp: [0x23, 4],
  money: [0x27, 2],
  prizeChance: [0x29, 1],
  attackProc: [0x30, 2],
}

type Changes = Partial<Record<keyof typeof fields, number>>

export function character(id: number, changes: Changes) {
  if (!Number.isInteger(id) || id < 0 || id >= 142) throw Error("Invalid character record")
  const start = 0xCEB678 + 74 * id
  return (Object.keys(changes) as (keyof Changes)[]).map(key => {
    const [offset, width] = fields[key]
    return write(start + offset, ...little(changes[key]!, width))
  })
}

export default [
  ...character(0x33, { hp: 300, attack: 88, money: 40 }), // Bad Dawg
  ...character(0x34, { hp: 250, attack: 51, defense: 200, magicDefense: 193, money: 40, attackProc: 22 }), // Skullclaw
  ...character(0x35, { attack: 66, magicDefense: 60, evade: 65, money: 40 }), // Will o' the Wisp
  ...character(0x36, { money: 600 }), // Stone Cobra
  ...character(0x37, { attack: 96, money: 600 }), // Stone Cobra
  ...character(0x38, { attack: 62, money: 200 }), // Oglin
  ...character(0x39, { hp: 120, attack: 82, defense: 200, hitRate: 70, money: 240 }), // Hedgadillo
  ...character(0x3A, { hp: 900, attack: 90, hitRate: 70 }), // Bad Boy
  ...character(0x3B, { attack: 25, money: 240, prizeChance: 8 }), // Tumble Weed
  ...character(0x3C, { attack: 49, hitRate: 55, money: 120 }), // Mummy Cat
  ...character(0x3D, { hp: 200, attack: 130, hitRate: 65, money: 800 }), // Red Jelly Ball
  ...character(0x3E, { attack: 41, exp: 70, money: 60 }), // Lime Slime
  ...character(0x3F, { hp: 90, attack: 53, exp: 120, money: 60 }), // Blue Goo
  ...character(0x40, { attack: 58, hitRate: 65, exp: 120, money: 20 }), // Dancin' Fool
  ...character(0x41, { attack: 58, hitRate: 65, exp: 150, money: 20 }), // Dancin' Fool
  ...character(0x42, { attack: 137, hitRate: 100, exp: 1000 }), // Neo Greeble
  ...character(0x45, { attack: 145, hitRate: 70, exp: 2000, money: 40 }), // Guardbot
  ...character(0x46, { attack: 136, magicDefense: 48, hitRate: 40, money: 2400 }), // Mechaduster
  ...character(0x47, { attack: 40, exp: 5000, money: 2000 }), // Aegis
  ...character(0x48, { hp: 500, attack: 80, hitRate: 50, exp: 800 }), // Tentacle
  ...character(0x49, { hp: 250, attack: 54, hitRate: 70, exp: 400 }), // Tiny Tentacle
  ...character(0x4A, { hp: 2800, exp: 6000 }), // Aquagoth
  ...character(0x4B, { attack: 64, hitRate: 100 }), // No native name
  ...character(0x4C, { hp: 4000, attack: 156, hitRate: 40, exp: 3500 }), // Timberdrake
  ...character(0x4D, { hp: 6600, attack: 136, hitRate: 35, money: 3000 }), // Sterling
  ...character(0x4E, { hp: 3000, attack: 90, defense: 280, hitRate: 80, exp: 2000 }), // FootKnight
  ...character(0x4F, { hp: 3600, exp: 2000 }), // Verminator
  ...character(0x50, { exp: 28, money: 20 }), // Rat
  ...character(0x51, { money: 20 }), // Rat
  ...character(0x52, { attack: 56 }), // Vigor
  ...character(0x53, { hp: 150, defense: 160, magicDefense: 193 }), // Rimsala
  ...character(0x54, { hp: 1600, attack: 70, hitRate: 70, money: 1200 }), // Rimsala
  ...character(0x55, { attack: 165, hitRate: 75, exp: 4000, money: 2000 }), // Rimsala
  ...character(0x56, { money: 8 }), // Will o' the Wisp
  ...character(0x57, { hp: 1200, attack: 42, exp: 992 }), // Magmar
  ...character(0x58, { hp: 3200, attack: 85, magicDefense: 240 }), // Megataur
  ...character(0x59, { money: 96 }), // Raptor
  ...character(0x5A, { attack: 98, defense: 160, hitRate: 85, exp: 600, money: 96 }), // Raptor
  ...character(0x5C, { money: 100 }), // Viper
  ...character(0x5D, { attack: 75, magicDefense: 224, evade: 5, exp: 150, money: 20 }), // Rogue
  ...character(0x5E, { attack: 38, defense: 100, hitRate: 60, money: 180 }), // Mad Monk
  ...character(0x5F, { attack: 66, hitRate: 60, exp: 150, money: 80 }), // Son of Set
  ...character(0x60, { hp: 250, attack: 75, defense: 160, magicDefense: 16, hitRate: 65, exp: 400 }), // Son of Anhur
  ...character(0x61, { hp: 750, attack: 73, hitRate: 70 }), // Mini-Taur
  ...character(0x62, { namePointer: 0xC46F77, exp: 15, money: 24 }), // Skelesnail (2.6 points to the last two letters of Mad Monk)
  ...character(0x63, { exp: 18, money: 54 }), // Frippo
  ...character(0x64, { money: 24 }), // Widowmaker
  ...character(0x65, { attack: 37, hitRate: 40, money: 36 }), // Sand Spider
  ...character(0x66, { attack: 73, hitRate: 50, exp: 280, money: 60 }), // Wood Mite
  ...character(0x67, { attack: 31, exp: 240, money: 80, attackProc: 22 }), // Bone Buzzard
  ...character(0x68, { attack: 76, hitRate: 70, exp: 500, money: 100, attackProc: 22 }), // Skullclaw
  ...character(0x69, { money: 34 }), // Tar Skull
  ...character(0x6A, { hp: 1280, exp: 1000 }), // Salabog
  ...character(0x6B, { money: 200 }), // Flowering Death
  ...character(0x6C, { money: 14 }), // Carniflower
  ...character(0x6D, { money: 4 }), // Wimpy Flower
  ...character(0x6F, { attack: 106, defense: 80, hitRate: 60, exp: 274, money: 220, attackProc: 18 }), // Gore Grub
  ...character(0x70, { money: 8 }), // Maggot
  ...character(0x71, { exp: 100, money: 2, prizeChance: 8 }), // Mosquito
  ...character(0x72, { attack: 195, hitRate: 75, exp: 100, money: 200, prizeChance: 8 }), // Mosquito
  ...character(0x73, { hp: 8000, exp: 15000 }), // Mungola
  ...character(0x74, { hp: 600, attack: 150, defense: 360, magicDefense: 16, hitRate: 40 }), // Old Nick
  ...character(0x75, { hp: 600, attack: 90, defense: 80, magicDefense: 57, hitRate: 75 }), // Mephista
  ...character(0x76, { unknown11: 50 }), // Thraxx's heart
  ...character(0x77, { defense: 120, exp: 12000, money: 9000 }), // Coleoptera's heart
  ...character(0x78, { hp: 3600, attack: 175, defense: 240, hitRate: 60 }), // Right Claw
  ...character(0x79, { hp: 3600, defense: 240, hitRate: 60 }), // Left Claw
  ...character(0x7D, { attack: 89, magicDefense: 240, hitRate: 60, exp: 360, money: 160 }), // Gargon
  ...character(0x7E, { attack: 112, defense: 200, hitRate: 60, exp: 500, money: 160 }), // Dragoil
  ...character(0x7F, { attack: 141, magicDefense: 32, hitRate: 65, exp: 1000, money: 1200 }), // Floating Fan
  ...character(0x80, { attack: 145, hitRate: 65, exp: 200, money: 400 }), // Sphere Bot
  ...character(0x83, { money: 20 }), // Rat
  ...character(0x84, { money: 560 }), // Mechaduster
  ...character(0x85, { attack: 125, hitRate: 55, exp: 1000 }), // Tentacle
  ...character(0x86, { attack: 105, hitRate: 75, exp: 600 }), // Tiny Tentacle
  ...character(0x88, { magicDefense: 48, hitRate: 90, exp: 2454, money: 9600 }), // Raptor
  ...character(0x89, { money: 500 }), // Death Spider
  ...character(0x8A, { attack: 185 }), // Eye of Rimsala
  ...character(0x8B, { attack: 185 }), // Dark Toaster
  ...character(0x8C, { attack: 180 }), // Magmar
  ...character(0x8D, { attack: 230 }), // Carltron's Robot
]
