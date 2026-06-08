// Sanity check: run the metric addressing engine against the fetched data and
// print stats + a few sample records. Run with: npx tsx scripts/verify-engine.ts
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { runMetricAddressing } from "../src/addressing/metricAddressing";
import type {
  BuildingCollection,
  RoadCollection,
  WardCollection,
} from "../src/types";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "data");
const read = (f: string) => JSON.parse(readFileSync(join(dir, f), "utf8"));

const roads = read("roads.geojson") as RoadCollection;
const wards = read("wards.geojson") as WardCollection;
const buildings = read("buildings.geojson") as BuildingCollection;

console.log(
  `Loaded ${roads.features.length} roads, ${wards.features.length} wards, ${buildings.features.length} buildings.`
);

const result = runMetricAddressing(buildings, roads, wards, { ward: null });
console.log("\nStats:", result.stats);

console.log("\nSample addresses:");
for (const r of result.records.slice(0, 12)) {
  console.log(
    `  No.${String(r.houseNumber).padStart(4)} ${r.side.padEnd(4)} | Ward ${
      r.ward ?? "?"
    } | ${r.roadName.slice(0, 28).padEnd(28)} | ${Math.round(
      r.distance
    )}m | ${r.plusCode}`
  );
}

const named = result.records.filter((r) => r.roadName !== "Unnamed road").length;
console.log(
  `\n${named}/${result.records.length} addresses are on named roads.`
);
