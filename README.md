# Lahan Map — Plus Codes & Metric Addressing

> An open-source web map for **Lahan Municipality, Siraha, Nepal** that gives every
> spot a free Plus Code and auto-assigns scientific house numbers to buildings,
> aligned with Nepal's official **Metric Addressing System (MAS)**.

![Status](https://img.shields.io/badge/status-proof--of--concept-orange)
![License](https://img.shields.io/badge/license-MIT-blue)
![Stack](https://img.shields.io/badge/React%20%2B%20TypeScript%20%2B%20MapLibre-informational)
![Data](https://img.shields.io/badge/data-OpenStreetMap-7ebc6f)

---

## What it does

1. **Click-to-address** — click anywhere on the map to get a shareable **Plus Code**
   (works today, no government approval needed).
2. **Live map layers** from OpenStreetMap — roads (named roads highlighted), ward
   boundaries, and building footprints, all toggleable.
3. **Metric addressing engine** — automatically assigns house numbers to buildings
   based on their distance from the nearest road intersection, with odd numbers on
   one side and even on the other (the same logic Nepal's MAS uses).
4. **Export** — download the generated addresses as **CSV** and **GeoJSON**
   (with OSM-compatible `addr:housenumber` / `addr:street` tags) to hand to the
   municipality or seed an OpenStreetMap import.

> ⚠️ **This is a proof of concept, not an official address registry.** Only Lahan
> Municipality (under Nepal's DUDBC framework) can issue official addresses. The
> purpose of this project is to demonstrate the idea on real data and produce
> artifacts you can take to a ward/municipal office.

---

## Why this approach (the realistic version)

- You **cannot upload official addresses to Google Maps.** Google derives addresses
  from authoritative/government data plus crowdsourced edits. For places without
  street addresses, Google's own answer is **Plus Codes**, which already work in
  Lahan — so this project uses them.
- Nepal already runs the **Metric Addressing System (MAS)** (DUDBC 2018 directive),
  deployed in Lalitpur, Kathmandu, and **Birgunj** (Madhesh Province, same as Lahan,
  funded via ADB's RUDP). This app mirrors MAS logic to stay **compatible with the
  official path**, not compete with it.
- The editable, permission-free map layer is **OpenStreetMap**, not Google.

---

## Quick start

### Prerequisites
- [Node.js](https://nodejs.org/) 18+ (developed on Node 22)
- npm

### Install & run

```bash
git clone https://github.com/<your-username>/lahan-map.git
cd lahan-map
npm install
npm run fetch-data   # downloads Lahan data from OpenStreetMap (one time)
npm run dev          # open http://localhost:5173
```

If you skip `fetch-data`, the app still runs and the Plus Code tool works — the
data layers and addressing pilot just stay empty until data is present.

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Preview the production build |
| `npm run fetch-data` | Fetch roads/wards/buildings from Overpass into `public/data/` |
| `npm run verify` | Run the addressing engine over the fetched data and print stats |

---

## How the addressing engine works

For each building footprint (see [`src/addressing/metricAddressing.ts`](src/addressing/metricAddressing.ts)):

1. Compute the building **centroid** and the **ward** it falls in (point-in-polygon).
2. Find the **nearest road** using an RBush spatial index + Turf `nearestPointOnLine`
   (scales to thousands of buildings in seconds).
3. Measure the **distance along the road** from its start vertex (reference
   intersection) — this drives the house number (metric = meters).
4. Determine the **side** of the road (left/right of travel direction) → odd numbers
   on one side, even on the other.
5. Attach a **Plus Code** to every address.

Verified output on real Lahan data:

```
Loaded 1258 roads, 22 wards, 3793 buildings.
Stats: { total: 3793, addressed: 3346, skippedNoRoad: 447, odd: 1657, even: 1689 }
```

---

## Tech stack

- [Vite](https://vitejs.dev/) + [React](https://react.dev/) + TypeScript
- [MapLibre GL JS](https://maplibre.org/) — open-source map renderer (OSM raster tiles, no API key)
- [open-location-code](https://github.com/google/open-location-code) — Plus Codes
- [Turf.js](https://turfjs.org/) + [RBush](https://github.com/mourner/rbush) — geospatial math + spatial index

## Project structure

```
lahan-map/
├─ public/data/          # fetched GeoJSON (roads, wards, buildings)
├─ scripts/
│  ├─ fetch-data.mjs      # pulls Lahan data from the Overpass API
│  └─ verify-engine.ts    # runs the engine over the data, prints stats
├─ src/
│  ├─ addressing/         # metric addressing engine
│  ├─ components/         # MapView (MapLibre)
│  ├─ lib/                # Plus Codes, CSV/GeoJSON export
│  ├─ App.tsx             # UI: layers, Plus Code panel, pilot, export
│  └─ config.ts           # Lahan center, bbox, colors, data paths
└─ README.md
```

---

## Data sources & licenses

| Layer | Source | License |
| --- | --- | --- |
| Roads, ward boundaries, buildings | OpenStreetMap via [Overpass API](https://overpass-api.de/) | ODbL |
| Plus Codes | Open Location Code | Apache-2.0 |
| Base map tiles | OpenStreetMap raster tiles | ODbL |

`scripts/fetch-data.mjs` pulls roads (all `highway` ways in the Lahan bbox), ward
boundaries (filtered to names containing "Lahan", since the bbox overlaps
neighbouring municipalities like Surunga and Dhangadhimai), and building footprints
within a smaller central **pilot** bbox.

---

## What's missing (current limitations)

These are **data and scope limitations, not bugs** — and they are exactly the gaps a
real municipal MAS project is meant to close:

- **Most Lahan roads are unnamed in OpenStreetMap**, so many generated addresses land
  on "Unnamed road." Meaningful addressing needs streets to be named first.
- **Wards 15 and 16 are not yet mapped** in OSM; the app shows the 22 that are.
- **Building footprints are uneven** — OSM coverage in Terai towns is patchy, and the
  fetch is limited to a central pilot box to keep file size sane.
- The reference intersection is simplified to each road's **start vertex**, rather
  than full MAS segmentation between named intersections.
- **No backend / persistence** — generated addresses live in the browser session and
  must be exported manually; there is no editing, correction, or collaboration flow.
- **No tests, no CI**, and the JS bundle is ~1.25 MB (full `@turf/turf` import).
- Uses **public OSM raster tiles**, which have usage limits and are not meant for
  production traffic.

---

## What's needed for perfection (roadmap)

### Data quality
- [ ] Name and clean up Lahan's roads in OpenStreetMap (the single biggest unlock).
- [ ] Map the missing wards (15, 16) and verify all 24 ward boundaries.
- [ ] Swap OSM footprints for full-coverage **[Google Open Buildings](https://sites.research.google/open-buildings/)** or **[Microsoft GlobalMLBuildingFootprints](https://github.com/microsoft/GlobalMLBuildingFootprints)** (same GeoJSON shape; auto-detected).
- [ ] Ground-truth a sample of generated addresses against field surveys.

### Engine accuracy
- [ ] Implement full MAS segmentation (number ranges per block between intersections).
- [ ] Guarantee unique house numbers per road; handle dense clusters and corner lots.
- [ ] Let users edit/override an assignment and re-run incrementally.

### Product & UX
- [ ] Address search ("find house 42 on X road") and reverse lookup.
- [ ] Printable, QR/NFC-ready **house plates** (Plus Code + house no + road + ward).
- [ ] Mobile-friendly layout and offline support (Plus Codes already work offline).
- [ ] Vector basemap + a properly keyed tile provider for production.

### Engineering
- [ ] Backend (e.g. Supabase/Postgres + PostGIS) for persistence, edits, and roles.
- [ ] Unit tests for the addressing engine + CI (GitHub Actions) on every PR.
- [ ] Code-split / tree-shake Turf to shrink the bundle.
- [ ] Internationalization (Nepali / Maithili / English).

### Real-world adoption (the actual hard part)
- [ ] Run a **single-ward pilot** with the ward office's blessing.
- [ ] Use the exported data + this map to pitch Lahan Municipality on adopting the
      official MAS, following the **Birgunj / ADB RUDP** template.
- [ ] Coordinate with DUDBC and the Survey Department for official recognition.
- [ ] Install physical street-name and house-number signage (without it, no scheme sticks).

---

## Contributing

Contributions are welcome — especially OpenStreetMap edits for Lahan (road names,
ward boundaries, buildings), engine improvements, and UX. Open an issue to discuss
larger changes before sending a PR.

## Acknowledgements

- Map data © OpenStreetMap contributors (ODbL)
- Plus Codes © Google (Apache-2.0)
- Inspired by Nepal's Metric Addressing System (DUDBC) and the Birgunj rollout

## License

[MIT](LICENSE) — see the `LICENSE` file. Note that the **map data** it consumes is
ODbL and the **Plus Code library** is Apache-2.0; respect those licenses when you
redistribute data or derivatives.
