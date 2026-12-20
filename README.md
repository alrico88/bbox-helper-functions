# bbox-helper-functions

Helper functions to inspect, validate, and convert bounding boxes (`[minLon, minLat, maxLon, maxLat]`) across GeoJSON, WKT, SQL/PostGIS, geohashes, and datasets.

## Installation

```bash
npm i bbox-helper-functions
```

Supports both ESM and CommonJS. Requires Node.js `>=22`.

## Usage

### ESM

```ts
import { getGeohashBBox, BBoxToGeoJSONPolygon } from 'bbox-helper-functions';

const bbox = getGeohashBBox('ezjmun');
const polygon = BBoxToGeoJSONPolygon(bbox);
```

### CommonJS

```js
const { getWKTBBox } = require('bbox-helper-functions');

const bbox = getWKTBBox(
  'POLYGON((-3.706512451171875 40.420074462890625,-3.70513916015625 40.420074462890625,-3.70513916015625 40.42144775390625,-3.706512451171875 40.42144775390625,-3.706512451171875 40.420074462890625))'
);
```

## API

### Types

- `BBox`: `[number, number, number, number]` (`[minLon, minLat, maxLon, maxLat]`)
- `Coord`: `[number, number]`
- `Corners`: `{ sw: Coord; nw: Coord; ne: Coord; se: Coord }`
- `GeoPoint`: `{ latitude: number; longitude: number }`
- `AccessorFunction<T>`: `(item: T) => number`
- `DatasetOptions<T>`:
  ```ts
  interface DatasetOptions<T> {
    latitudeProp?: string;
    longitudeProp?: string;
    latitudeAccessor?: AccessorFunction<T>;
    longitudeAccessor?: AccessorFunction<T>;
  }
  ```

### Bounding Box Checks

- `isPointInsideBBox(point, bbox)`: Returns `true` if `{ latitude, longitude }` is inside `bbox`. Handles antimeridian-crossing bboxes (`minLon > maxLon`).
- `isBBoxInsideBBox(bboxToCheck, bboxContainer)`: Returns `true` if `bboxToCheck` is fully contained within `bboxContainer`. Handles antimeridian-crossing bboxes.
- `doBBoxesIntersect(a, b)`: Returns `true` if bboxes `a` and `b` overlap or touch at an edge. Handles antimeridian-crossing bboxes.

### Conversions

- `BBoxToCorners(bbox)`: Returns `{ sw, nw, ne, se }` corners as `[lat, lon]` coordinates.
- `BBoxToGeoJSONPolygon(bbox)`: Validates `bbox` (4 finite numbers) and returns a GeoJSON `Polygon` with RFC 7946 counter-clockwise ring order (`[sw, se, ne, nw, sw]`).
- `BBoxToGeoJSONFeature(bbox, properties?)`: Wraps `BBoxToGeoJSONPolygon(bbox)` in a GeoJSON `Feature<Polygon>` (default `properties: {}`).
- `getGeoJSONBBox(geojson)`: Computes the `BBox` of a GeoJSON object via `@turf/bbox`.
- `BBoxToWKT(bbox)`: Validates `bbox` and converts it to a WKT `POLYGON` string.
- `getWKTBBox(wkt)`: Parses a WKT string and computes its `BBox`.

### Geohash Helpers

- `getGeohashBBox(geohash)`: Decodes a geohash into `[minLon, minLat, maxLon, maxLat]`.
- `getGeohashesInBBox(bbox, precision, strict?)`: Lists geohashes covering `bbox` at `precision`. When `strict` is `true`, only geohashes whose centroids lie inside `bbox` are returned.

### SQL & PostGIS

- `getBBoxSQLSentence(bbox, latitudeCol, longitudeCol)`: Validates `bbox` and builds an `AND ...` SQL filter clause. Uses a parenthesized `OR` condition for antimeridian-crossing bboxes (`minLon > maxLon`).
- `getBBoxPostGISSentence(bbox)`: Validates `bbox` and returns a valid PostGIS `ST_MakePolygon(ST_MakeLine(ARRAY[...]))` expression with SRID `4326` and a closed CCW ring.

### Datasets

- `getDatasetBBox(dataset, datasetOptions?)`: Computes the `BBox` of an array of items using property paths (defaulting to `'latitude'` and `'longitude'`) or accessor functions. Skips `null`, `undefined`, and non-finite coordinates. Returns `[-180, -90, 180, 90]` when the dataset is empty or contains no valid coordinates.

## Development

```bash
bun install
bun run check
bun run coverage
bun run build
```

## License

MIT
