import { useEffect, useMemo, useState } from "react";
import MapView, { type LayerVisibility } from "./components/MapView";
import { COLORS, DATA_PATHS } from "./config";
import { encodePlusCode, type PlusCodeResult } from "./lib/plusCode";
import { runMetricAddressing } from "./addressing/metricAddressing";
import {
  exportAddressesCsv,
  exportAddressesGeoJson,
} from "./lib/exportData";
import type {
  AddressRecord,
  BuildingCollection,
  RoadCollection,
  WardCollection,
} from "./types";
import type { FeatureCollection } from "geojson";

async function loadGeoJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(path);
    if (!res.ok) return null;
    const json = await res.json();
    if (!json || !Array.isArray(json.features)) return null;
    return json as T;
  } catch {
    return null;
  }
}

interface ClickInfo {
  lat: number;
  lng: number;
  pc: PlusCodeResult;
}

export default function App() {
  const [wards, setWards] = useState<WardCollection | null>(null);
  const [roads, setRoads] = useState<RoadCollection | null>(null);
  const [buildings, setBuildings] = useState<BuildingCollection | null>(null);
  const [dataState, setDataState] = useState<
    "loading" | "ready" | "missing"
  >("loading");

  const [click, setClick] = useState<ClickInfo | null>(null);
  const [copied, setCopied] = useState(false);

  const [visibility, setVisibility] = useState<LayerVisibility>({
    wards: true,
    roads: true,
    buildings: true,
    addresses: true,
  });

  const [selectedWard, setSelectedWard] = useState<number | "">("");
  const [addressRecords, setAddressRecords] = useState<AddressRecord[]>([]);
  const [addressPoints, setAddressPoints] = useState<FeatureCollection | null>(
    null
  );
  const [engineStatus, setEngineStatus] = useState("");
  const [running, setRunning] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [w, r, b] = await Promise.all([
        loadGeoJson<WardCollection>(DATA_PATHS.wards),
        loadGeoJson<RoadCollection>(DATA_PATHS.roads),
        loadGeoJson<BuildingCollection>(DATA_PATHS.buildings),
      ]);
      if (cancelled) return;
      setWards(w);
      setRoads(r);
      setBuildings(b);
      setDataState(w || r || b ? "ready" : "missing");
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const wardOptions = useMemo(() => {
    if (!wards) return [];
    const nums = wards.features
      .map((f) => f.properties?.ward)
      .filter((n): n is number => typeof n === "number");
    return Array.from(new Set(nums)).sort((a, b) => a - b);
  }, [wards]);

  const handleMapClick = (lng: number, lat: number) => {
    setClick({ lat, lng, pc: encodePlusCode(lat, lng) });
    setCopied(false);
  };

  const copyPlusCode = async () => {
    if (!click) return;
    try {
      await navigator.clipboard.writeText(click.pc.short);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard may be blocked; ignore
    }
  };

  const runEngine = () => {
    if (!buildings || !roads) {
      setEngineStatus("Need building and road data first. Run npm run fetch-data.");
      return;
    }
    setRunning(true);
    setEngineStatus("");
    // Defer so the spinner can paint before the synchronous compute.
    setTimeout(() => {
      try {
        const ward = selectedWard === "" ? null : Number(selectedWard);
        const result = runMetricAddressing(buildings, roads, wards, { ward });
        setAddressRecords(result.records);
        setAddressPoints(result.points);
        setEngineStatus(
          `Addressed ${result.stats.addressed} of ${result.stats.total} buildings` +
            (result.stats.skippedNoRoad
              ? ` (${result.stats.skippedNoRoad} too far from any road)`
              : "") +
            `. Odd: ${result.stats.odd}, Even: ${result.stats.even}.`
        );
      } catch (err) {
        setEngineStatus(`Engine error: ${(err as Error).message}`);
      } finally {
        setRunning(false);
      }
    }, 30);
  };

  const samplePlate = addressRecords[0];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <h1>Lahan Map</h1>
          <p>
            Plus Codes &amp; a metric house-addressing prototype for Lahan,
            Nepal. Aligned with Nepal&apos;s Metric Addressing System (MAS).
          </p>
        </div>

        <div className="card">
          <h2>Address this spot</h2>
          {click ? (
            <>
              <div className="row">
                <span className="label">Latitude</span>
                <span className="value">{click.lat.toFixed(6)}</span>
              </div>
              <div className="row">
                <span className="label">Longitude</span>
                <span className="value">{click.lng.toFixed(6)}</span>
              </div>
              <div
                className="pluscode"
                title="Click to copy"
                onClick={copyPlusCode}
              >
                {click.pc.short}
              </div>
              <div className="muted" style={{ marginTop: 6 }}>
                Full: {click.pc.full} {copied ? "· copied!" : "· click to copy"}
              </div>
            </>
          ) : (
            <p className="muted">
              Click anywhere on the map to get a Plus Code you can share today.
            </p>
          )}
        </div>

        <div className="card">
          <h2>Layers</h2>
          {(
            [
              ["wards", "Ward boundaries", COLORS.ward],
              ["roads", "Roads (named in amber)", COLORS.namedRoad],
              ["buildings", "Buildings", COLORS.building],
              ["addresses", "Generated addresses", COLORS.even],
            ] as const
          ).map(([key, label, color]) => (
            <label key={key} className="toggle">
              <input
                type="checkbox"
                checked={visibility[key]}
                onChange={(e) =>
                  setVisibility((v) => ({ ...v, [key]: e.target.checked }))
                }
              />
              <span className="swatch" style={{ background: color }} />
              {label}
            </label>
          ))}
          {dataState === "missing" && (
            <p className="muted" style={{ marginTop: 8 }}>
              No map data found in <code>public/data</code>. Run{" "}
              <code>npm run fetch-data</code> to download Lahan roads, wards and
              buildings from OpenStreetMap.
            </p>
          )}
          {dataState === "loading" && (
            <p className="muted">
              <span className="spinner" />
              Loading Lahan data...
            </p>
          )}
        </div>

        <div className="card">
          <h2>Metric addressing pilot</h2>
          <select
            value={selectedWard}
            onChange={(e) =>
              setSelectedWard(e.target.value === "" ? "" : Number(e.target.value))
            }
          >
            <option value="">All wards</option>
            {wardOptions.map((w) => (
              <option key={w} value={w}>
                Ward {w}
              </option>
            ))}
          </select>
          <div className="btn-row" style={{ marginTop: 8 }}>
            <button
              className="primary"
              onClick={runEngine}
              disabled={running || !buildings || !roads}
            >
              {running ? (
                <>
                  <span className="spinner" />
                  Running
                </>
              ) : (
                "Generate addresses"
              )}
            </button>
          </div>
          <div className="status" style={{ marginTop: 8 }}>
            {engineStatus}
          </div>

          {samplePlate && (
            <>
              <div className="muted" style={{ margin: "10px 0 6px" }}>
                Plate preview:
              </div>
              <div className="plate">
                <div className="pn">No. {samplePlate.houseNumber}</div>
                <div className="rn">{samplePlate.roadName}</div>
                <div className="rn">
                  Ward {samplePlate.ward ?? "?"} · {samplePlate.side}
                </div>
                <div className="pc">{samplePlate.plusCodeShort}</div>
              </div>
            </>
          )}

          {addressRecords.length > 0 && (
            <div className="btn-row" style={{ marginTop: 10 }}>
              <button
                onClick={() =>
                  exportAddressesCsv(
                    addressRecords,
                    `lahan-addresses${
                      selectedWard === "" ? "" : `-ward${selectedWard}`
                    }.csv`
                  )
                }
              >
                Export CSV
              </button>
              <button
                onClick={() =>
                  exportAddressesGeoJson(
                    addressRecords,
                    `lahan-addresses${
                      selectedWard === "" ? "" : `-ward${selectedWard}`
                    }.geojson`
                  )
                }
              >
                Export GeoJSON
              </button>
            </div>
          )}
        </div>

        <div className="footer-note">
          Proof-of-concept only · not an official address registry. Map data ©
          OpenStreetMap contributors. Plus Codes © Google (Apache-2.0).
        </div>
      </aside>

      <div className="map-wrap">
        <MapView
          onMapClick={handleMapClick}
          wards={wards}
          roads={roads}
          buildings={buildings}
          addresses={addressPoints}
          visibility={visibility}
          highlightWard={selectedWard === "" ? null : Number(selectedWard)}
        />
      </div>
    </div>
  );
}
