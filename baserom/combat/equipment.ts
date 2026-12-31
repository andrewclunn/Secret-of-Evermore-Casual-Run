import { little, write } from "../../src/patch.ts"

// The weapon number is a byte offset in the pointer table at $C43874.
// Keep the name pointer at +2 and all action data in the original record.
export const weapons: [id: number, name: string, power: number][] = [
  [0x02, "Bone Crusher", 13],
  [0x04, "Gladiator Sword", 27],
  [0x06, "Crusader Sword", 38],
  [0x08, "Neutron Blade", 65],
  [0x0A, "Spider's Claw", 18],
  [0x0C, "Bronze Axe", 33],
  [0x0E, "Knight Basher", 47],
  [0x10, "Atom Smasher", 70],
  [0x12, "Horn Spear", 23],
  [0x14, "Bronze Spear", 28],
  [0x16, "Lance", 37],
  [0x18, "Laser Lance", 65],
]

// The first two pieces in each group retain their native values.
// +0 contributes to the effective defense; +2 is the menu comparison value.
// The existing balance uses the same value in both words.
export const helmets: [string, number][] = [
  ["Dino Helm", 5], ["Bronze Helmet", 8], ["Obsidian Helm", 13],
  ["Centurion Helm", 19], ["Titan's Crown", 27], ["Dragon Helm", 37],
  ["Knight's Helm", 49], ["Lightning Helm", 64], ["Old Reliable", 79], ["Brainstorm", 96],
]
export const armwear: [string, number][] = [
  ["Claw Guard", 3], ["Serpent Bracer", 7], ["Bronze Gauntlet", 10],
  ["Gloves Of Ra", 16], ["Iron Bracer", 22], ["Magician's Ring", 29],
  ["Dragon's Claw", 38], ["Cyberglove", 47], ["Protector Ring", 57], ["Virtual Glove", 65],
]

function armor(first: number, rows: [string, number][]) {
  if (rows.length !== 10) throw Error("Expected ten edited armor slots")
  return rows.map(([, defense], i) => {
    const displayedDefense = defense
    return write(first + i * 10, ...little(defense), ...little(displayedDefense))
  })
}

export default [
  ...weapons.map(([id, , power]) => write(0xC438E6 + (id / 2 - 1) * 36, ...little(power))),
  write(0xC43ADE, ...little(600)), // Cryo-Blast, ammunition index 4
  ...armor(0xC43B8E, helmets),
  ...armor(0xC43C06, armwear),
  write(0xC45AA0, ...little(80), ...little(200)), // Petal and Nectar HP
]
