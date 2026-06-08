import {
  bbox as turfBbox,
  bearing,
  booleanPointInPolygon,
  centroid as turfCentroid,
  flatten,
  nearestPointOnLine,
} from "@turf/turf";
import RBush from "rbush";
import type { Feature, LineString, Point, Position } from "geojson";
import { encodePlusCode } from "../lib/plusCode";
import type {
  AddressPoint,
  AddressRecord,
  BuildingCollection,
  RoadCollection,
  WardCollection,
} from "../types";

export interface EngineOptions {
  /** Max distance (m) from a building to a road to still assign an address. */
  maxRoadDistance: number;
  /** Ward to restrict the run to (null = whole dataset). */
  ward: number | null;
}

const DEFAULTS: EngineOptions = { maxRoadDistance: 60, ward: null };

interface Engine {
  records: AddressRecord[];
  points: { type: "FeatureCollection"; features: AddressPoint[] };
  stats: {
    total: number;
    addressed: number;
    skippedNoRoad: number;
    odd: number;
    even: number;
  };
}

/**
 * Assigns metric house numbers to building footprints, mirroring Nepal's
 * Metric Addressing System (MAS): a house's number is derived from its distance
 * (in meters) from the road's reference intersection, with odd numbers on one
 * side of the road and even numbers on the other.
 */
export function runMetricAddressing(
  buildings: BuildingCollection,
  roads: RoadCollection,
  wards: WardCollection | null,
  opts: Partial<EngineOptions> = {}
): Engine {
  const options = { ...DEFAULTS, ...opts };
  const roadLines = flatten(roads).features.filter(
    (f): f is Feature<LineString> => f.geometry?.type === "LineString"
  );

  // Spatial index over road lines so each building only tests nearby roads,
  // turning an O(buildings * roads) scan into a near-linear lookup.
  const index = new RBush<RoadIndexItem>();
  index.load(
    roadLines.map((line) => {
      const [minX, minY, maxX, maxY] = turfBbox(line);
      return { minX, minY, maxX, maxY, line };
    })
  );

  const records: AddressRecord[] = [];
  const points: AddressPoint[] = [];
  let considered = 0;
  let skippedNoRoad = 0;
  let odd = 0;
  let even = 0;

  for (let i = 0; i < buildings.features.length; i++) {
    const b = buildings.features[i];
    if (!b.geometry) continue;

    const c = turfCentroid(b);
    const [lng, lat] = c.geometry.coordinates as [number, number];

    const ward = wardOf([lng, lat], wards);
    if (options.ward != null && ward !== options.ward) continue;
    considered++;

    const nearest = findNearestRoad(
      [lng, lat],
      index,
      options.maxRoadDistance
    );
    if (!nearest) {
      skippedNoRoad++;
      continue;
    }

    const distance = nearest.distanceAlong; // meters from road start
    const side = nearest.side;
    const houseNumber = metricHouseNumber(distance, side);
    const pc = encodePlusCode(lat, lng);

    const id = String(b.properties?.id ?? `b${i}`);
    const roadName = nearest.roadName;

    if (side === "odd") odd++;
    else even++;

    records.push({
      id,
      houseNumber,
      side,
      roadName,
      distance,
      ward,
      lat,
      lng,
      plusCode: pc.full,
      plusCodeShort: pc.short,
    });

    points.push({
      type: "Feature",
      geometry: { type: "Point", coordinates: [lng, lat] },
      properties: {
        id,
        houseNumber,
        side,
        roadName,
        distance,
        ward,
        plusCode: pc.full,
      },
    });
  }

  // Stable, human-friendly ordering: by road, then number.
  records.sort(
    (a, b) => a.roadName.localeCompare(b.roadName) || a.houseNumber - b.houseNumber
  );

  return {
    records,
    points: { type: "FeatureCollection", features: points },
    stats: {
      total: considered,
      addressed: records.length,
      skippedNoRoad,
      odd,
      even,
    },
  };
}

function wardOf(coord: Position, wards: WardCollection | null): number | null {
  if (!wards) return null;
  for (const w of wards.features) {
    if (!w.geometry) continue;
    try {
      if (booleanPointInPolygon(coord, w as Feature<never>)) {
        const n = w.properties?.ward;
        return typeof n === "number" ? n : null;
      }
    } catch {
      // ignore malformed polygons
    }
  }
  return null;
}

interface RoadIndexItem {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  line: Feature<LineString>;
}

interface NearestRoad {
  roadName: string;
  /** Distance (m) measured along the road from its start vertex. */
  distanceAlong: number;
  side: "odd" | "even";
}

function findNearestRoad(
  coord: Position,
  index: RBush<RoadIndexItem>,
  maxDistanceM: number
): NearestRoad | null {
  const pt: Feature<Point> = {
    type: "Feature",
    geometry: { type: "Point", coordinates: coord },
    properties: {},
  };

  // Search box around the point, padded by the max distance (converted to deg).
  const padDeg = maxDistanceM / 111_320;
  let candidates = index.search({
    minX: coord[0] - padDeg,
    minY: coord[1] - padDeg,
    maxX: coord[0] + padDeg,
    maxY: coord[1] + padDeg,
  });
  // Fallback to a wider net if nothing nearby (rare, sparse areas).
  if (candidates.length === 0) {
    const wide = padDeg * 6;
    candidates = index.search({
      minX: coord[0] - wide,
      minY: coord[1] - wide,
      maxX: coord[0] + wide,
      maxY: coord[1] + wide,
    });
  }

  let best: {
    dist: number;
    line: Feature<LineString>;
    snapped: Position;
    location: number; // meters along line
    index: number;
  } | null = null;

  for (const { line } of candidates) {
    if (line.geometry.coordinates.length < 2) continue;
    const snap = nearestPointOnLine(line, pt, { units: "meters" });
    const d = snap.properties.dist ?? Infinity; // meters
    if (best === null || d < best.dist) {
      best = {
        dist: d,
        line,
        snapped: snap.geometry.coordinates,
        location: snap.properties.location ?? 0, // meters (units passed above)
        index: snap.properties.index ?? 0,
      };
    }
  }

  if (!best || best.dist > maxDistanceM) return null;

  const coords = best.line.geometry.coordinates;
  const segStart = coords[Math.min(best.index, coords.length - 2)];
  const segEnd = coords[Math.min(best.index + 1, coords.length - 1)];
  const roadBearing = bearing(segStart, segEnd);
  const toPointBearing = bearing(best.snapped, coord);
  const diff = ((toPointBearing - roadBearing + 360) % 360);
  // diff in (0,180): point is to the right of travel direction -> even side.
  const side: "odd" | "even" = diff < 180 ? "even" : "odd";

  const name = best.line.properties?.name;
  const roadName =
    typeof name === "string" && name.trim().length > 0 ? name : "Unnamed road";

  return { roadName, distanceAlong: best.location, side };
}

/**
 * Metric house number from distance: base is meters from the intersection,
 * then parity is forced to match the side (odd side -> odd numbers).
 */
function metricHouseNumber(distanceM: number, side: "odd" | "even"): number {
  let n = Math.max(1, Math.round(distanceM));
  const wantOdd = side === "odd";
  if (wantOdd && n % 2 === 0) n += 1;
  if (!wantOdd && n % 2 === 1) n += 1;
  return n;
}
