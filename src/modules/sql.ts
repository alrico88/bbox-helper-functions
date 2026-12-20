import Formatter from 'string-object-formatter';
import type { BBox } from './bbox.ts';
import { BBoxToCorners, checkBBox, enforceLonLatCorners } from './helpers.ts';

/**
 * Gets a SQL sentence to use to filter a BBox
 * Checks if a certain column value is inside a BBox
 *
 * @param  {BBox} bbox The BBox to use as filter
 * @param  {string} latitudeCol The latitude column name
 * @param  {string} longitudeCol The longitude column name
 * @return {string} The SQL sentence
 */
export function getBBoxSQLSentence(bbox: BBox, latitudeCol: string, longitudeCol: string): string {
  checkBBox(bbox);

  const [minLon, minLat, maxLon, maxLat] = bbox;
  const formatter = new Formatter('{{', '}}');
  const template =
    minLon <= maxLon
      ? 'AND {{latitudeCol}} <= {{maxLat}} AND {{latitudeCol}} >= {{minLat}} AND {{longitudeCol}} <= {{maxLon}} AND {{longitudeCol}} >= {{minLon}}'
      : 'AND {{latitudeCol}} <= {{maxLat}} AND {{latitudeCol}} >= {{minLat}} AND ({{longitudeCol}} >= {{minLon}} OR {{longitudeCol}} <= {{maxLon}})';

  return formatter.format(template, {
    latitudeCol,
    longitudeCol,
    minLat,
    minLon,
    maxLat,
    maxLon,
  });
}

/**
 * Creates a PostGIS bounding box expression from a BBox
 *
 * @param {BBox} bbox The BBox to convert to a polygon
 * @return {string} The SQL sentences
 */
export function getBBoxPostGISSentence(bbox: BBox): string {
  checkBBox(bbox);

  const [minLon, minLat, maxLon, maxLat] = bbox;
  const unwrappedBBox: BBox = [minLon, minLat, maxLon < minLon ? maxLon + 360 : maxLon, maxLat];
  const { sw, se, nw, ne } = enforceLonLatCorners(BBoxToCorners(unwrappedBBox));
  const toPoint = ([lon, lat]: [number, number]): string =>
    `ST_SetSRID(ST_MakePoint(${lon}, ${lat}), 4326)`;

  return `ST_MakePolygon(ST_MakeLine(ARRAY[${toPoint(sw)}, ${toPoint(se)}, ${toPoint(ne)}, ${toPoint(nw)}, ${toPoint(sw)}]))`;
}
