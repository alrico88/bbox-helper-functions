import type { Feature, GeoJsonProperties, Polygon, GeoJSON } from 'geojson';
import { bbox as turfBBox } from '@turf/bbox';
import type { BBox } from './bbox.ts';
import { BBoxToCorners, checkBBox, latLonToLonLat } from './helpers.ts';

export function BBoxToGeoJSONPolygon(bbox: BBox): Polygon {
  checkBBox(bbox);

  const [minLon, minLat, maxLon, maxLat] = bbox;
  const unwrappedBBox: BBox = [minLon, minLat, maxLon < minLon ? maxLon + 360 : maxLon, maxLat];
  const { sw, se, nw, ne } = BBoxToCorners(unwrappedBBox);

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
