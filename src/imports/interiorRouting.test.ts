import { describe, expect, it } from 'vitest'
import { findIndoorRoute, interiorByBuilding } from './interiorRouting'
import type { Interior } from './types'

const topRoom = (int: Interior) => {
  const floor = [...int.floors].sort((a, b) => b.level - a.level)[0]
  return floor.rooms[0]
}

const floorOf = (int: Interior, roomId: string) => int.floors.find((f) => f.rooms.some((r) => r.id === roomId))!.id

describe('findIndoorRoute', () => {
  it('covers every mapped building', () => {
    expect([...interiorByBuilding.keys()]).toEqual(expect.arrayContaining(['bldg-ec', 'bldg-h', 'bldg-cs', 'bldg-e']))
  })

  for (const [buildingId, int] of interiorByBuilding) {
    describe(buildingId, () => {
      it('reaches a room on the top floor, entering at a known door', () => {
        const room = topRoom(int)
        const r = findIndoorRoute(int, room.id)
        expect(r, room.id).not.toBeNull()
        expect(int.entrances.map((e) => e.entranceId)).toContain(r!.entranceId)
        expect(r!.steps[0].text).toMatch(/^Enter through/)
        expect(r!.legs.at(-1)!.floorId).toBe(int.floors.find((f) => f.rooms.includes(room))!.id)
      })

      it('uses no stairs when step-free', () => {
        const room = topRoom(int)
        const r = findIndoorRoute(int, room.id, { stepFree: true })
        expect(r, room.id).not.toBeNull()
        expect(r!.legs.at(-1)!.floorId).toBe(floorOf(int, room.id))
        expect(r!.transfers.length).toBeGreaterThan(0)
        expect(r!.transfers.every((t) => t.core.type === 'elevator')).toBe(true)
        expect(r!.steps.map((s) => s.text)).not.toContainEqual(expect.stringMatching(/Take the stairs/))
      })

      it('starts at the requested entrance', () => {
        const room = topRoom(int)
        for (const e of int.entrances) {
          const r = findIndoorRoute(int, room.id, { fromEntranceId: e.entranceId })
          expect(r, e.entranceId).not.toBeNull()
          expect(r!.entranceId).toBe(e.entranceId)
        }
      })

      it('returns null for an unknown room', () => {
        expect(findIndoorRoute(int, 'no-such-room')).toBeNull()
      })
    })
  }
})
