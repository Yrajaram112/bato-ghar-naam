import type { AddressRecord } from "../types";

function download(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function csvCell(v: unknown): string {
  const s = v == null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function exportAddressesCsv(records: AddressRecord[], filename: string) {
  const headers = [
    "house_number",
    "side",
    "road_name",
    "ward",
    "distance_m",
    "lat",
    "lng",
    "plus_code",
    "plus_code_short",
  ];
  const lines = [headers.join(",")];
  for (const r of records) {
    lines.push(
      [
        r.houseNumber,
        r.side,
        r.roadName,
        r.ward ?? "",
        Math.round(r.distance),
        r.lat.toFixed(6),
        r.lng.toFixed(6),
        r.plusCode,
        r.plusCodeShort,
      ]
        .map(csvCell)
        .join(",")
    );
  }
  download(filename, lines.join("\n"), "text/csv;charset=utf-8");
}

export function exportAddressesGeoJson(
  records: AddressRecord[],
  filename: string
) {
  const fc = {
    type: "FeatureCollection",
    features: records.map((r) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: [r.lng, r.lat] },
      properties: {
        house_number: r.houseNumber,
        side: r.side,
        road_name: r.roadName,
        ward: r.ward,
        distance_m: Math.round(r.distance),
        // OSM-compatible tags so the file can seed an OSM import / review.
        "addr:housenumber": r.houseNumber,
        "addr:street": r.roadName,
        plus_code: r.plusCode,
      },
    })),
  };
  download(filename, JSON.stringify(fc, null, 2), "application/geo+json");
}
