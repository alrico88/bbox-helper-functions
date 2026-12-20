import { geojsonToWkt, wktToGeojson } from 'wkt-parser-helper';
import { bbox as turfBBox } from '@turf/bbox';
import { BBoxToGeoJSONPolygon } from './geojson.ts';
import { checkBBox } from './helpers.ts';
import type { BBox } from './bbox.ts';

/**
 * Converts a BBox to WKT
 *
 * @param  {BBox} bbox The BBox to convert to WKT
 * @return {string} The resulting WKT
 */
export function BBoxToWKT(bbox: BBox): string {
  checkBBox(bbox);

  const geoJSON = BBoxToGeoJSONPolygon(bbox);

  return geojsonToWkt(geoJSON);
}

/**
 * Gets the BBox of a WKT
 *
 * @param  {string} wkt The WKT to get BBox of
 * @return {BBox} The WKT BBox
 */
export function getWKTBBox(wkt: string): BBox {
  return turfBBox(wktToGeojson(wkt)) as BBox;
}
