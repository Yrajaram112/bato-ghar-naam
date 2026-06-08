import type {
  Feature,
  FeatureCollection,
  LineString,
  MultiLineString,
  Point,
  Polygon,
  MultiPolygon,
} from "geojson";

export type WardFeature = Feature<Polygon | MultiPolygon, { ward?: number; name?: string }>;
export type RoadFeature = Feature<
  LineString | MultiLineString,
  { name?: string; highway?: string; id?: string | number }
>;
export type BuildingFeature = Feature<
  Polygon | MultiPolygon,
  { id?: string | number; [key: string]: unknown }
>;

export type WardCollection = FeatureCollection<Polygon | MultiPolygon, { ward?: number; name?: string }>;
export type RoadCollection = FeatureCollection<
  LineString | MultiLineString,
  { name?: string; highway?: string; id?: string | number }
>;
export type BuildingCollection = FeatureCollection<
  Polygon | MultiPolygon,
  { id?: string | number; [key: string]: unknown }
>;

/** A single house address produced by the metric addressing engine. */
export interface AddressRecord {
  id: string;
  houseNumber: number;
  side: "odd" | "even";
  roadName: string;
  /** Distance in meters from the road's reference intersection. */
  distance: number;
  ward: number | null;
  lat: number;
  lng: number;
  plusCode: string;
  plusCodeShort: string;
}

export type AddressPoint = Feature<
  Point,
  {
    id: string;
    houseNumber: number;
    side: "odd" | "even";
    roadName: string;
    distance: number;
    ward: number | null;
    plusCode: string;
  }
>;
