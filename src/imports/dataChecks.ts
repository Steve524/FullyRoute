import buildingsData from './buildings.json'
import entrancesData from './entrances.json'
import graphData from './graph.json'
import interiorsData from './interiors.json'
import scheduleData from './schedule.json'
import walkwaysData from './walkways.json'
import walkwayAccessData from './walkway-access.json'
import nearbyData from './nearby.json'
import regionData from './region.json'
import footprintsData from './footprints.json'
import { distanceM } from './geo'
import { distanceToPoly, pointInPoly, type RoutePoint } from './geometry'
import type { Building, Entrance, Graph, Interior, PlanPoint, RegionData, ScheduleFile } from './types'

// Tolerances for traced floor-plan geometry, in plan meters.
const PLAN_SLACK_M = 0.5
const MIN_OVERLAP_M2 = 0.5
const MIN_OVERLAP_SHARE = 0.05
// Below this, the plan is likely rotated/misplaced against its map footprint.
const MIN_FOOTPRINT_IOU = 0.6

const pt = ([x, y]: PlanPoint): RoutePoint => ({ x, y })
const ring = (r: PlanPoint[]) => r.map(pt)
const shoelace = (r: RoutePoint[]) =>
  Math.abs(r.reduce((s, p, i) => s + p.x * r[(i + 1) % r.length].y - r[(i + 1) % r.length].x * p.y, 0)) / 2
const inAny = (p: RoutePoint, rings: RoutePoint[][]) => rings.some((r) => pointInPoly(p, r))
// How far a point lies outside a shell (0 when inside any ring).
const outsideBy = (p: RoutePoint, rings: RoutePoint[][]) => Math.min(...rings.map((r) => distanceToPoly(p, r)))
// Distance to the nearest edge, whether the point is inside or not.
const toEdge = (p: RoutePoint, r: RoutePoint[]) =>
  Math.min(
    ...r.map((a, i) => {
      const b = r[(i + 1) % r.length]
      const [dx, dy] = [b.x - a.x, b.y - a.y]
      const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)))
      return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy)
    }),
  )

// Areas of two shapes and of their overlap, sampled on an n×n grid over both.
function overlap(a: RoutePoint[][], b: RoutePoint[][], n: number) {
  const all = [...a.flat(), ...b.flat()]
  const [x0, x1] = [Math.min(...all.map((p) => p.x)), Math.max(...all.map((p) => p.x))]
  const [y0, y1] = [Math.min(...all.map((p) => p.y)), Math.max(...all.map((p) => p.y))]
  const cell = ((x1 - x0) * (y1 - y0)) / (n * n)
  let inA = 0
  let inB = 0
  let both = 0
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const p = { x: x0 + ((i + 0.5) * (x1 - x0)) / n, y: y0 + ((j + 0.5) * (y1 - y0)) / n }
      const ia = inAny(p, a)
      const ib = inAny(p, b)
      inA += +ia
      inB += +ib
      both += +(ia && ib)
    }
  return { a: inA * cell, b: inB * cell, both: both * cell }
}

const boxesTouch = (a: RoutePoint[], b: RoutePoint[]) =>
  Math.max(...a.map((p) => p.x)) > Math.min(...b.map((p) => p.x)) &&
  Math.max(...b.map((p) => p.x)) > Math.min(...a.map((p) => p.x)) &&
  Math.max(...a.map((p) => p.y)) > Math.min(...b.map((p) => p.y)) &&
  Math.max(...b.map((p) => p.y)) > Math.min(...a.map((p) => p.y))

// Traced plans must be internally consistent and sit on their map footprint.
function checkPlanGeometry(int: Interior, out: string[], warnings: string[]) {
  const where = `interiors[${int.buildingId}]`
  const shellOf = (floorId: string) => (int.floors.find((f) => f.id === floorId)?.outline ?? int.outline).map(ring)
  const fmt = (n: number) => n.toFixed(1)

  for (const f of int.floors) {
    const shell = shellOf(f.id)
    const rooms = f.rooms.map((r) => ({ r, poly: ring(r.poly) }))
    for (const { r, poly } of rooms) {
      const far = Math.max(...poly.map((p) => outsideBy(p, shell)))
      if (far > PLAN_SLACK_M) out.push(`${where}: ${f.id} room ${r.number} extends ${fmt(far)} m outside the floor outline`)
      const off = toEdge(pt(r.door), poly)
      if (off > PLAN_SLACK_M) out.push(`${where}: ${f.id} room ${r.number} door is ${fmt(off)} m from its walls`)
    }
    for (let i = 0; i < rooms.length; i++)
      for (let j = i + 1; j < rooms.length; j++) {
        const [a, b] = [rooms[i], rooms[j]]
        if (!boxesTouch(a.poly, b.poly)) continue
        const o = overlap([a.poly], [b.poly], 24)
        const smaller = Math.min(shoelace(a.poly), shoelace(b.poly))
        if (o.both > MIN_OVERLAP_M2 && o.both > MIN_OVERLAP_SHARE * smaller)
          out.push(`${where}: ${f.id} rooms ${a.r.number} and ${b.r.number} overlap by ~${fmt(o.both)} m²`)
      }
    for (const line of f.corridors)
      for (const p of line) {
        const far = outsideBy(pt(p), shell)
        if (far > PLAN_SLACK_M) out.push(`${where}: ${f.id} corridor point [${p}] is ${fmt(far)} m outside the floor outline`)
      }
  }
  for (const c of int.cores)
    for (const floorId of c.floors) {
      const far = outsideBy(pt(c.point), shellOf(floorId))
      if (far > PLAN_SLACK_M) out.push(`${where}: core ${c.id} is ${fmt(far)} m outside the ${floorId} outline`)
    }
  for (const e of int.entrances) {
    const far = outsideBy(pt(e.point), shellOf(e.floorId))
    if (far > PLAN_SLACK_M) out.push(`${where}: entrance ${e.entranceId} is ${fmt(far)} m outside the ${e.floorId} outline`)
  }

  // Plan meters -> map px through `origin`; compare with the footprint traced from the map.
  const footprint = (footprintsData as { name: string | null; poly: number[][] }[])
    .filter((fp) => fp.name === int.name)
    .map((fp) => fp.poly.map(([x, y]) => ({ x, y })))
  if (!footprint.length) {
    warnings.push(`${where}: no footprints.json outline named "${int.name}", so plan alignment isn't checked`)
    return
  }
  const { x, y, metersPerPixel: mpp } = int.origin
  const plan = int.outline.map((r) => r.map(([px, py]) => ({ x: x + px / mpp, y: y + py / mpp })))
  const o = overlap(plan, footprint, 60)
  const iou = o.both / (o.a + o.b - o.both)
  if (iou < MIN_FOOTPRINT_IOU)
    out.push(`${where}: outline overlaps its map footprint by only ${Math.round(iou * 100)}% (rotated or misplaced?)`)
}

export interface DataReport {
  problems: string[] // broken references or invalid values; should always be empty
  warnings: string[] // known gaps that degrade a feature but don't break it
}

// Cross-file consistency of the local data.
export function checkData(): DataReport {
  const buildings = buildingsData as Building[]
  const entrances = entrancesData as Entrance[]
  const graph = graphData as Graph
  const interiors = interiorsData as unknown as Interior[]
  const schedule = scheduleData as ScheduleFile
  const walkwayCount = (walkwaysData as unknown[]).length
  const barriers = (walkwayAccessData as { barriers: { line: number }[] }).barriers

  const out: string[] = []
  const warnings: string[] = []
  const dupes = (kind: string, ids: string[]) => {
    const seen = new Set<string>()
    for (const id of ids) {
      if (seen.has(id)) out.push(`${kind}: duplicate id "${id}"`)
      seen.add(id)
    }
    return seen
  }

  const buildingIds = dupes('buildings', buildings.map((b) => b.id))
  for (const b of buildings)
    if (b.hostId && !buildingIds.has(b.hostId)) out.push(`buildings: ${b.id} hostId "${b.hostId}" not found`)

  const entranceById = new Map(entrances.map((e) => [e.id, e]))
  dupes('entrances', entrances.map((e) => e.id))
  for (const e of entrances) {
    if (!buildingIds.has(e.buildingId)) out.push(`entrances: ${e.id} buildingId "${e.buildingId}" not found`)
    if (!e.position.pixel && !e.position.geo) out.push(`entrances: ${e.id} has no position`)
  }

  const nodeIds = dupes('graph nodes', graph.nodes.map((n) => n.id))
  for (const n of graph.nodes)
    if (n.buildingId && !buildingIds.has(n.buildingId)) out.push(`graph: node ${n.id} buildingId "${n.buildingId}" not found`)
  dupes('graph edges', graph.edges.map((e) => e.id))
  for (const e of graph.edges) {
    if (!nodeIds.has(e.from) || !nodeIds.has(e.to)) out.push(`graph: edge ${e.id} joins a missing node`)
    if (!(e.weightM > 0)) out.push(`graph: edge ${e.id} weightM must be positive`)
  }

  for (const int of interiors) {
    const where = `interiors[${int.buildingId}]`
    if (!buildingIds.has(int.buildingId)) out.push(`${where}: building not found`)
    const floorIds = new Set(int.floors.map((f) => f.id))
    dupes(`${where} rooms`, int.floors.flatMap((f) => f.rooms.map((r) => r.id)))
    for (const c of int.cores)
      for (const f of c.floors) if (!floorIds.has(f)) out.push(`${where}: core ${c.id} serves missing floor "${f}"`)
    const unlinked: string[] = []
    for (const e of int.entrances) {
      if (!floorIds.has(e.floorId)) out.push(`${where}: entrance ${e.entranceId} on missing floor "${e.floorId}"`)
      const ent = entranceById.get(e.entranceId)
      if (!ent) unlinked.push(e.entranceId)
      else if (ent.buildingId !== int.buildingId)
        out.push(`${where}: entrance ${e.entranceId} belongs to ${ent.buildingId}`)
    }
    if (unlinked.length)
      warnings.push(
        `${where}: ${unlinked.length} of ${int.entrances.length} indoor entrances have no entrances.json door ` +
          `(${unlinked.join(', ')}), so indoor routes there can't start at the outdoor arrival door`,
      )
    checkPlanGeometry(int, out, warnings)
  }

  for (const i of schedule.items) {
    if (i.buildingId && !buildingIds.has(i.buildingId)) out.push(`schedule: ${i.id} buildingId "${i.buildingId}" not found`)
    if (i.roomNumber !== null && typeof i.roomNumber !== 'string') out.push(`schedule: ${i.id} roomNumber must be a string`)
  }

  for (const b of barriers)
    if (!Number.isInteger(b.line) || b.line < 0 || b.line >= walkwayCount)
      out.push(`walkway-access: barrier line ${b.line} is not a walkways.json index`)

  // Off-campus places (OpenStreetMap import) must stay separate from campus ids and inside the 2-mile area.
  const region = regionData as RegionData
  const nearby = nearbyData as Building[]
  for (const id of dupes('nearby', nearby.map((p) => p.id)))
    if (buildingIds.has(id)) out.push(`nearby: ${id} clashes with a buildings.json id`)
  for (const p of nearby) {
    if (p.kind !== 'poi' || !p.poiType) out.push(`nearby: ${p.id} must be a poi with a poiType`)
    if (!p.position.geo) out.push(`nearby: ${p.id} has no geo position`)
    else if (distanceM(region.center, p.position.geo) > region.radiusM + 1)
      out.push(`nearby: ${p.id} is outside the ${region.radiusM} m radius`)
  }
  const nodeCount = region.nodes.length
  region.ways.forEach((w, i) => {
    if (w.n.length < 2 || w.n.some((n) => !Number.isInteger(n) || n < 0 || n >= nodeCount))
      out.push(`region: way ${i} has an invalid node list`)
    if (w.drive && !(w.mps! > 0)) out.push(`region: way ${i} is drivable but has no speed`)
  })

  return { problems: out, warnings }
}
