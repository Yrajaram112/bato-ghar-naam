import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  COLORS,
  INITIAL_ZOOM,
  LAHAN_CENTER,
  OSM_RASTER_TILES,
} from "../config";
import type {
  BuildingCollection,
  RoadCollection,
  WardCollection,
} from "../types";
import type { FeatureCollection } from "geojson";

export interface LayerVisibility {
  wards: boolean;
  roads: boolean;
  buildings: boolean;
  addresses: boolean;
}

interface MapViewProps {
  onMapClick: (lng: number, lat: number) => void;
  wards: WardCollection | null;
  roads: RoadCollection | null;
  buildings: BuildingCollection | null;
  addresses: FeatureCollection | null;
  visibility: LayerVisibility;
  highlightWard: number | null;
}

const EMPTY: FeatureCollection = { type: "FeatureCollection", features: [] };

export default function MapView({
  onMapClick,
  wards,
  roads,
  buildings,
  addresses,
  visibility,
  highlightWard,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const loadedRef = useRef(false);
  const onClickRef = useRef(onMapClick);
  onClickRef.current = onMapClick;

  // Initialize the map once.
  useEffect(() => {
    if (mapRef.current || !containerRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      center: LAHAN_CENTER,
      zoom: INITIAL_ZOOM,
      attributionControl: { compact: true },
      style: {
        version: 8,
        sources: {
          osm: {
            type: "raster",
            tiles: OSM_RASTER_TILES,
            tileSize: 256,
            maxzoom: 19,
            attribution: "© OpenStreetMap contributors",
          },
        },
        layers: [{ id: "osm", type: "raster", source: "osm" }],
      },
    });
    mapRef.current = map;

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-left");

    map.on("click", (e) => {
      onClickRef.current(e.lngLat.lng, e.lngLat.lat);
      if (!markerRef.current) {
        markerRef.current = new maplibregl.Marker({ color: "#2f81f7" });
      }
      markerRef.current.setLngLat(e.lngLat).addTo(map);
    });

    map.on("load", () => {
      // Vector data sources (populated later via setData).
      map.addSource("wards", { type: "geojson", data: EMPTY });
      map.addSource("roads", { type: "geojson", data: EMPTY });
      map.addSource("buildings", { type: "geojson", data: EMPTY });
      map.addSource("addresses", { type: "geojson", data: EMPTY });

      map.addLayer({
        id: "wards-fill",
        type: "fill",
        source: "wards",
        paint: { "fill-color": COLORS.ward, "fill-opacity": 0.06 },
      });
      map.addLayer({
        id: "wards-line",
        type: "line",
        source: "wards",
        paint: {
          "line-color": COLORS.ward,
          "line-width": 1.5,
          "line-opacity": 0.8,
        },
      });
      map.addLayer({
        id: "wards-highlight",
        type: "line",
        source: "wards",
        paint: { "line-color": "#ffd000", "line-width": 3 },
        filter: ["==", ["get", "ward"], -1],
      });
      map.addLayer({
        id: "wards-label",
        type: "symbol",
        source: "wards",
        layout: {
          "text-field": ["concat", "Ward ", ["to-string", ["get", "ward"]]],
          "text-size": 12,
          "text-font": ["Open Sans Regular"],
        },
        paint: {
          "text-color": "#cfe2ff",
          "text-halo-color": "#0f1419",
          "text-halo-width": 1.5,
        },
      });

      map.addLayer({
        id: "roads-line",
        type: "line",
        source: "roads",
        paint: {
          "line-color": [
            "case",
            ["has", "name"],
            COLORS.namedRoad,
            COLORS.road,
          ],
          "line-width": ["case", ["has", "name"], 2.2, 1.2],
          "line-opacity": 0.85,
        },
      });

      map.addLayer({
        id: "buildings-fill",
        type: "fill",
        source: "buildings",
        paint: {
          "fill-color": COLORS.building,
          "fill-opacity": 0.35,
          "fill-outline-color": COLORS.building,
        },
      });

      map.addLayer({
        id: "addresses-circle",
        type: "circle",
        source: "addresses",
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 13, 3, 18, 7],
          "circle-color": [
            "match",
            ["get", "side"],
            "odd",
            COLORS.odd,
            "even",
            COLORS.even,
            "#ffffff",
          ],
          "circle-stroke-color": "#0f1419",
          "circle-stroke-width": 1,
        },
      });
      map.addLayer({
        id: "addresses-label",
        type: "symbol",
        source: "addresses",
        minzoom: 15,
        layout: {
          "text-field": ["to-string", ["get", "houseNumber"]],
          "text-size": 11,
          "text-offset": [0, -1],
          "text-font": ["Open Sans Regular"],
        },
        paint: {
          "text-color": "#ffffff",
          "text-halo-color": "#0f1419",
          "text-halo-width": 1.2,
        },
      });

      // Popups for address points.
      map.on("click", "addresses-circle", (e) => {
        const f = e.features?.[0];
        if (!f) return;
        const p = f.properties as Record<string, unknown>;
        const html = `<strong>House ${p.houseNumber}</strong> (${p.side})<br/>${p.roadName}<br/>${Math.round(
          Number(p.distance)
        )} m from intersection<br/><code>${p.plusCode}</code>`;
        new maplibregl.Popup()
          .setLngLat(e.lngLat)
          .setHTML(html)
          .addTo(map);
      });
      map.on("mouseenter", "addresses-circle", () => {
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", "addresses-circle", () => {
        map.getCanvas().style.cursor = "";
      });

      loadedRef.current = true;
      map.fire("data-ready");
    });

    return () => {
      map.remove();
      mapRef.current = null;
      loadedRef.current = false;
    };
  }, []);

  // Push data into sources whenever it changes.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const apply = () => {
      (map.getSource("wards") as maplibregl.GeoJSONSource | undefined)?.setData(
        wards ?? EMPTY
      );
      (map.getSource("roads") as maplibregl.GeoJSONSource | undefined)?.setData(
        roads ?? EMPTY
      );
      (
        map.getSource("buildings") as maplibregl.GeoJSONSource | undefined
      )?.setData(buildings ?? EMPTY);
      (
        map.getSource("addresses") as maplibregl.GeoJSONSource | undefined
      )?.setData(addresses ?? EMPTY);
    };
    if (loadedRef.current) apply();
    else map.once("data-ready", apply);
  }, [wards, roads, buildings, addresses]);

  // Layer visibility.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const setVis = (id: string, on: boolean) => {
      if (map.getLayer(id))
        map.setLayoutProperty(id, "visibility", on ? "visible" : "none");
    };
    const apply = () => {
      setVis("wards-fill", visibility.wards);
      setVis("wards-line", visibility.wards);
      setVis("wards-label", visibility.wards);
      setVis("roads-line", visibility.roads);
      setVis("buildings-fill", visibility.buildings);
      setVis("addresses-circle", visibility.addresses);
      setVis("addresses-label", visibility.addresses);
    };
    if (loadedRef.current) apply();
    else map.once("data-ready", apply);
  }, [visibility]);

  // Highlighted ward outline.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const apply = () => {
      if (map.getLayer("wards-highlight"))
        map.setFilter("wards-highlight", [
          "==",
          ["get", "ward"],
          highlightWard ?? -1,
        ]);
    };
    if (loadedRef.current) apply();
    else map.once("data-ready", apply);
  }, [highlightWard]);

  return <div ref={containerRef} className="map" />;
}
