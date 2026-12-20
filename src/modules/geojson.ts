import type { Feature, GeoJsonProperties, Polygon, GeoJSON } from 'geojson';
import turfBBox from '@turf/bbox';
import type { BBox } from './bbox.ts';
import { BBoxToCorners, checkBBox, latLonToLonLat } from './helpers.ts';

export function BBoxToGeoJSONPolygon(bbox: BBox): Polygon {
  checkBBox(bbox);

  const { sw, se, nw, ne } = BBoxToCorners(bbox);

  return {
    type: 'Polygon',
    coordinates: [[sw, se, ne, nw, sw].map((d) => latLonToLonLat(d))],
  };
}

export function BBoxToGeoJSONFeature(
  bbox: BBox,
  properties: GeoJsonProperties = {}
): Feature<Polygon> {
  return {
    type: 'Feature',
    geometry: BBoxToGeoJSONPolygon(bbox),
    properties,
  };
}

export function getGeoJSONBBox(geojson: GeoJSON): BBox {
  return turfBBox(geojson) as BBox;
}
