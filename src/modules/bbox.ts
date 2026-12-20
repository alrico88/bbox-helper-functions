export type BBox = [number, number, number, number];

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

type LonRange = [number, number];

function splitLonRanges(minLon: number, maxLon: number): LonRange[] {
  if (minLon <= maxLon) {
    return [[minLon, maxLon]];
  }

  return [
    [minLon, 180],
    [-180, maxLon],
  ];
}

/**
 * Checks if a BBox is completely contained in another BBox
 *
 * @param {BBox} bboxToCheck The BBox to check if it's inside
 * @param {BBox} bboxContainer The BBox container
 * @return {boolean} Whether the BBox is inside the other BBox
 */
export function isBBoxInsideBBox(
  bboxToCheck: BBox,
  bboxContainer: BBox,
): boolean {
  const [containerMinLon, containerMinLat, containerMaxLon, containerMaxLat] =
    bboxContainer;
  const [toCheckMinLon, toCheckMinLat, toCheckMaxLon, toCheckMaxLat] =
    bboxToCheck;

  const isLatitudeOK =
    containerMinLat <= toCheckMinLat && containerMaxLat >= toCheckMaxLat;

  if (!isLatitudeOK) {
    return false;
  }

  const containerRanges = splitLonRanges(containerMinLon, containerMaxLon);
  const toCheckRanges = splitLonRanges(toCheckMinLon, toCheckMaxLon);

  return toCheckRanges.every(([tMin, tMax]) =>
    containerRanges.some(([cMin, cMax]) => cMin <= tMin && cMax >= tMax),
  );
}

/**
 * Checks if a point is inside a BBox
 *
 * @param {GeoPoint} point The point to check
 * @param {BBox} bbox The BBox to check
 * @return {boolean} Whether the point is inside the BBox
 */
export function isPointInsideBBox(point: GeoPoint, bbox: BBox): boolean {
  const { latitude, longitude } = point;
  const [minLon, minLat, maxLon, maxLat] = bbox;
  const isLatitudeOK = latitude >= minLat && latitude <= maxLat;
  const isLongitudeOK =
    minLon <= maxLon
      ? longitude >= minLon && longitude <= maxLon
      : longitude >= minLon || longitude <= maxLon;

  return isLatitudeOK && isLongitudeOK;
}

/**
 * Checks if a BBox intersects another
 *
 * @param {BBox} a A BBox
 * @param {BBox} b Another BBox
 * @return {boolean}
 */
export function doBBoxesIntersect(a: BBox, b: BBox): boolean {
  const [aMinLon, aMinLat, aMaxLon, aMaxLat] = a;
  const [bMinLon, bMinLat, bMaxLon, bMaxLat] = b;

  if (aMinLat > bMaxLat || aMaxLat < bMinLat) {
    return false;
  }

  const aRanges = splitLonRanges(aMinLon, aMaxLon);
  const bRanges = splitLonRanges(bMinLon, bMaxLon);

  return aRanges.some(([aMin, aMax]) =>
    bRanges.some(([bMin, bMax]) => aMin <= bMax && aMax >= bMin),
  );
}
