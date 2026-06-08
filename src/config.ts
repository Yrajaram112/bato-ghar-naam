// Central configuration for the Lahan map app.

// Lahan Municipality center (Siraha District, Madhesh Province, Nepal).
export const LAHAN_CENTER: [number, number] = [86.4917, 26.7083]; // [lng, lat]

export const INITIAL_ZOOM = 13;

// Bounding box used for Overpass data fetches: [west, south, east, north].
// Generous box around the municipality (167 km^2). Tighten as needed.
export const LAHAN_BBOX = {
  west: 86.42,
  south: 26.66,
  east: 86.56,
  north: 26.76,
};

export const COLORS = {
  ward: "#2f81f7",
  wardFill: "rgba(47, 129, 247, 0.06)",
  road: "#8b98a5",
  namedRoad: "#d29922",
  building: "#3fb950",
  odd: "#e3742f",
  even: "#2f81f7",
};

// Public OSM raster tiles. Fine for a prototype; swap to a keyed provider for production.
export const OSM_RASTER_TILES = [
  "https://a.tile.openstreetmap.org/{z}/{x}/{y}.png",
  "https://b.tile.openstreetmap.org/{z}/{x}/{y}.png",
  "https://c.tile.openstreetmap.org/{z}/{x}/{y}.png",
];

export const DATA_PATHS = {
  wards: "/data/wards.geojson",
  roads: "/data/roads.geojson",
  buildings: "/data/buildings.geojson",
};
