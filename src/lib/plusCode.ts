import olcPkg from "open-location-code";

// open-location-code is CommonJS: `exports.OpenLocationCode = OpenLocationCode`.
const OpenLocationCode =
  (olcPkg as { OpenLocationCode?: new () => OlcInstance }).OpenLocationCode ??
  (olcPkg as unknown as new () => OlcInstance);

interface OlcInstance {
  encode(lat: number, lng: number, codeLength?: number): string;
  shorten(code: string, lat: number, lng: number): string;
  decode(code: string): { latitudeCenter: number; longitudeCenter: number };
}

const olc: OlcInstance = new OpenLocationCode();

export interface PlusCodeResult {
  /** Full 10+ digit global code, e.g. "7MMP9F2X+QH". */
  full: string;
  /**
   * Short code relative to a reference point with the locality appended,
   * e.g. "9F2X+QH Lahan". Falls back to the full code when shortening fails.
   */
  short: string;
}

/**
 * Compute a Plus Code for a coordinate. Plus Codes (Open Location Code) are
 * Google's free, offline addressing scheme for places without street addresses,
 * and work in Lahan today without any official adoption.
 */
export function encodePlusCode(
  lat: number,
  lng: number,
  locality = "Lahan, Nepal"
): PlusCodeResult {
  const full = olc.encode(lat, lng, 10);
  let short = full;
  try {
    const shortened = olc.shorten(full, lat, lng);
    short = `${shortened} ${locality}`;
  } catch {
    short = full;
  }
  return { full, short };
}
