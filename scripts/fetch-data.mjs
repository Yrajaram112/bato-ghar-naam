// Fetches Lahan map data from the OpenStreetMap Overpass API and writes
// GeoJSON files into public/data/. Run with: npm run fetch-data
//
// Outputs:
//   public/data/roads.geojson      - highway ways (with names where tagged)
//   public/data/wards.geojson      - administrative boundaries (ward polygons)
//   public/data/buildings.geojson  - building footprints in a central pilot area
//
// Building footprints from OSM are often sparse in Terai towns. For a denser
// dataset, see Google Open Buildings / Microsoft GlobalMLBuildingFootprints
// (documented in the README) and drop a buildings.geojson here instead.

import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import osmtogeojson from "osmtogeojson";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, "..", "public", "data");

// Full municipality bbox: [south, west, north, east]
const BBOX = [26.66, 86.42, 26.76, 86.56];
// Smaller central pilot area for building footprints (keeps file size sane).
const PILOT = [26.698, 86.478, 26.722, 86.506];

const ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
];

const UA =
  "lahan-map/0.1 (OpenStreetMap data fetch for Lahan addressing prototype)";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function overpass(query) {
  let lastErr;
  for (let attempt = 0; attempt < 3; attempt++) {
    for (const url of ENDPOINTS) {
      try {
        process.stdout.write(`  querying ${url} ... `);
        const res = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            "User-Agent": UA,
            Accept: "application/json",
          },
          body: "data=" + encodeURIComponent(query),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        console.log("ok");
        return json;
      } catch (err) {
        console.log("failed:", err.message);
        lastErr = err;
        await sleep(2000);
      }
    }
    if (attempt < 2) {
      console.log("  retrying after backoff...");
      await sleep(5000);
    }
  }
  throw lastErr;
}

const b = BBOX.join(",");
const p = PILOT.join(",");

const roadsQuery = `[out:json][timeout:90];
way["highway"](${b});
out geom;`;

const wardsQuery = `[out:json][timeout:90];
(
  relation["boundary"="administrative"]["admin_level"~"^(8|9|10)$"](${b});
  way["boundary"="administrative"]["admin_level"~"^(8|9|10)$"](${b});
);
out geom;`;

const buildingsQuery = `[out:json][timeout:120];
(
  way["building"](${p});
  relation["building"](${p});
);
out geom;`;

function extractWardNumber(props = {}) {
  const candidates = [props.ref, props.name, props["name:en"]];
  for (const c of candidates) {
    if (c == null) continue;
    const m = String(c).match(/(\d{1,2})/);
    if (m) {
      const n = Number(m[1]);
      if (n >= 1 && n <= 99) return n;
    }
  }
  return undefined;
}

function cleanRoads(fc) {
  fc.features = fc.features.filter(
    (f) =>
      f.geometry &&
      (f.geometry.type === "LineString" || f.geometry.type === "MultiLineString")
  );
  for (const f of fc.features) {
    const { name, highway } = f.properties || {};
    f.properties = { id: f.id, ...(name ? { name } : {}), ...(highway ? { highway } : {}) };
  }
  return fc;
}

function cleanWards(fc) {
  fc.features = fc.features.filter((f) => {
    if (
      !f.geometry ||
      (f.geometry.type !== "Polygon" && f.geometry.type !== "MultiPolygon")
    )
      return false;
    // The bbox overlaps neighbouring municipalities; keep only Lahan wards.
    const name = String(f.properties?.name ?? "");
    return /lahan/i.test(name);
  });
  for (const f of fc.features) {
    const ward = extractWardNumber(f.properties);
    const name = f.properties?.name;
    f.properties = { ...(ward != null ? { ward } : {}), ...(name ? { name } : {}) };
  }
  return fc;
}

function cleanBuildings(fc) {
  fc.features = fc.features.filter(
    (f) =>
      f.geometry &&
      (f.geometry.type === "Polygon" || f.geometry.type === "MultiPolygon")
  );
  for (const f of fc.features) {
    f.properties = { id: f.id };
  }
  return fc;
}

async function run() {
  await mkdir(OUT_DIR, { recursive: true });

  console.log("Fetching roads...");
  const roads = cleanRoads(osmtogeojson(await overpass(roadsQuery)));
  await writeFile(
    join(OUT_DIR, "roads.geojson"),
    JSON.stringify(roads)
  );
  console.log(`  -> ${roads.features.length} road features`);

  console.log("Fetching ward boundaries...");
  let wards;
  try {
    wards = cleanWards(osmtogeojson(await overpass(wardsQuery)));
  } catch {
    wards = { type: "FeatureCollection", features: [] };
  }
  await writeFile(
    join(OUT_DIR, "wards.geojson"),
    JSON.stringify(wards)
  );
  console.log(`  -> ${wards.features.length} ward features`);
  if (wards.features.length === 0) {
    console.log(
      "  (No ward polygons in OSM for this bbox. The app still works; the\n" +
        "   ward selector will be empty and addressing runs over all data.)"
    );
  }

  console.log("Fetching building footprints (pilot area)...");
  const buildings = cleanBuildings(osmtogeojson(await overpass(buildingsQuery)));
  await writeFile(
    join(OUT_DIR, "buildings.geojson"),
    JSON.stringify(buildings)
  );
  console.log(`  -> ${buildings.features.length} building features`);

  console.log("\nDone. Data written to public/data/.");
}

run().catch((err) => {
  console.error("\nFetch failed:", err.message);
  process.exit(1);
});
