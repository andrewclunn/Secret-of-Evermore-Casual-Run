import { little, write } from "../../src/patch.ts"
import { byteEquals, call, changeMap, end, globalScript, pointer, setByte, setFlag, when } from "../../src/event.ts"

// See docs/mappings.md#events for VM operands and the US map-script table.
const outside = 0x06
const lower = 0x55
const upper = 0x56
const floor = { [outside]: 0, [lower]: 1, [upper]: 2 }
type Room = keyof typeof floor
const boyRoom = 0x2357
const dogRoom = 0x2358
const boy = 0x50
const dog = 0x51
const reunited = 0x045E
const boyArrival = 0x0469
const dogArrival = 0x046A
const dogAbsent = 0x0048
const boyAbsent = 0x0049

function route(id: number, address: number, actor: number, before: number[], after: number[], alternate: number[] = []) {
  // Compare the global selection at $0F42. The temporary script actor can lag after SELECT.
  const selected = [0x04, ...little(0x0F42), 0x55, 0x29, actor, 0xA2]
  const guarded = when(selected, before, alternate)
  const separated = [...guarded, ...(actor === boy ? [end] : [0x3F, 0xB4, 1, 0, ...little(id), end])]
  return [
    write(0xD28294 + id, ...pointer(address)),
    write(address, 0x08, 0x85, ...little(reunited), ...little(separated.length), ...separated, ...after),
  ]
}

function stairs(id: number, address: number, from: Room, to: Room, x: number, y: number, setup: number) {
  const intro = from === outside || to === outside ? globalScript(0) : []
  const leave = to === lower || setup === 0x28
    ? when([0x85, ...little(0x0462)], [...setFlag(dogArrival, true), ...setFlag(dogAbsent, true)]) : []
  const arrival = to === outside
    ? when(byteEquals(dogRoom, floor[outside]), setFlag(dogArrival, true))
    : from === lower ? setFlag(dogArrival, true) : []
  const update = setByte(boyRoom, floor[to])
  const path = setup === 0x28
    ? [...leave, ...arrival, ...setFlag(boyAbsent, false), ...update]
    : [...leave, ...update, ...arrival]
  const exit = [...globalScript(setup), ...changeMap(to, x, y), end]
  // After reunion the native path updates the current actor's floor.
  return route(id, address, boy, [...intro, ...path, ...exit],
    [...intro, ...when([0xD7], setByte(dogRoom, floor[to]), path), ...exit])
}

const switchRooms: Record<number, Room> = { 0x1878: lower, 0x1881: upper, 0x195C: outside }

function switchFrom(actor: number, id: number) {
  const current = switchRooms[id]
  const leavingDog = actor === dog
  const destination = leavingDog ? boyRoom : dogRoom
  const select = [0x98, leavingDog ? 0xD0 : 0xD1]
  const restore = leavingDog ? 0xBD : 0xBF
  const sameRoom = current === outside ? [...select, restore] : [restore, ...select]
  const disable = leavingDog ? 0xBE : 0xBC
  const save = call(leavingDog ? 0xD2A411 : 0xD2A3F3)
  const start = !leavingDog && current === outside ? [...save, disable] : [disable, ...save]

  function travel(to: Room) {
    const fade = to === outside || (current === outside && (to === lower || !leavingDog))
    const entry = to === outside ? changeMap(outside, 0x4B, 0xA9)
      : to === lower ? changeMap(lower, 0x89, 0x97) : changeMap(upper, 0x53, 0x7B)
    return [...setFlag(leavingDog ? boyArrival : dogArrival, true),
      ...(fade ? globalScript(0) : []), ...globalScript(0x2E), ...select, ...entry]
  }

  const [first, last] = ([lower, upper, outside] as Room[]).filter(room => room !== current)
  return [...start, ...setByte(leavingDog ? dogRoom : boyRoom, floor[current]),
    ...when(byteEquals(destination, floor[current]), sameRoom,
      when(byteEquals(destination, floor[first]), travel(first),
        when(byteEquals(destination, floor[last]), travel(last))))]
}

function select(id: number, address: number) {
  return route(id, address, dog, switchFrom(dog, id), [0xBD, 0xBF, 0x98, 0xD3, end], switchFrom(boy, id))
}

export default [
  write(0xD58A61, end), // disable only the reverse water jump
  // Trigger, script address, source, destination, tile X/Y, transition script.
  ...stairs(0x0096, 0xFCE6B8, outside, upper, 0x54, 0x70, 0x26),
  ...stairs(0x0099, 0xFCE680, outside, upper, 0x74, 0x70, 0x26),
  ...stairs(0x009C, 0xFCE6F0, outside, upper, 0x8C, 0x48, 0x1C),
  ...stairs(0x0DC8, 0xFCE765, lower, upper, 0x06, 0x18, 0x26),
  ...stairs(0x0DCB, 0xFCE729, lower, upper, 0xB6, 0x68, 0x26),
  ...stairs(0x0E4C, 0xFCE7F1, upper, lower, 0x3E, 0x3E, 0x21),
  ...stairs(0x0E4F, 0xFCE7A1, upper, lower, 0xD4, 0x6C, 0x21),
  ...stairs(0x0E52, 0xFCE8E5, upper, outside, 0x5B, 0x33, 0x28),
  ...stairs(0x0E55, 0xFCE893, upper, outside, 0x46, 0x4E, 0x21),
  ...stairs(0x0E58, 0xFCE841, upper, outside, 0x5E, 0x4E, 0x21),
  ...select(0x1878, 0xFCE95B),
  ...select(0x1881, 0xFCEA0C),
  ...select(0x195C, 0xFCEABD),
]
