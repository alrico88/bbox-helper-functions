import {
  BBoxToCorners,
  BBoxToWKT,
  BBoxToGeoJSONPolygon,
  BBoxToGeoJSONFeature,
  getGeoJSONBBox,
  getWKTBBox,
  getBBoxSQLSentence,
  getGeohashBBox,
  type BBox,
  getDatasetBBox,
  isBBoxInsideBBox,
  isPointInsideBBox,
  getGeohashesInBBox,
  getBBoxPostGISSentence,
  doBBoxesIntersect,
} from "../src";
import { geojsonToWkt } from "wkt-parser-helper";
import { geohashToPolygonFeature } from "geohash-to-geojson";
import turfBbox from "@turf/bbox";
import type { Feature, Polygon } from "geojson";
import { enforceLonLatCorners, type Corners } from "../src/modules/helpers";
import { describe, expect, test } from "vitest";

const testBBox: BBox = [-3.708011, 40.418038, -3.687877, 40.428754];

const [minLon, minLat, maxLon, maxLat] = testBBox;

const asPolygon: Polygon = {
  type: "Polygon",
  coordinates: [
    [
      [minLon, minLat],
      [minLon, maxLat],
      [maxLon, maxLat],
      [maxLon, minLat],
      [minLon, minLat],
    ],
  ],
};

const asFeature: Feature = {
  type: "Feature",
  geometry: asPolygon,
  properties: {
    test: "testValue",
  },
};

interface DatasetItem {
  latitude: number;
  longitude: number;
}

const dataset: DatasetItem[] = [
  {
    latitude: -3,
    longitude: 3,
  },
  {
    latitude: -5,
    longitude: 3,
  },
  {
    latitude: 1,
    longitude: 2,
  },
  {
    latitude: 2,
    longitude: 19,
  },
];

const bboxCorners: Corners = {
  sw: [minLat, minLon],
  nw: [maxLat, minLon],
  ne: [maxLat, maxLon],
  se: [minLat, maxLon],
};

describe("Testing BBoxHelper methods", () => {
  test("Corners should be an object with sw, nw, ne, se properties", () => {
    const asCorners = BBoxToCorners(testBBox);

    expect(asCorners).toStrictEqual(bboxCorners);
  });

  test("Converting BBox to WKT should return the same representation as a polygon with 5 coordinates, sw, nw, ne, se, and sw again", () => {
    const asCorners = BBoxToWKT(testBBox);

    expect(asCorners).toStrictEqual(geojsonToWkt(asPolygon));
  });

  test("Converting BBox to GeoJSON polygon should return a polygon with 5 coordinates, sw, nw, ne, se, and sw again", () => {
    const polygon = BBoxToGeoJSONPolygon(testBBox);
    expect(polygon).toStrictEqual(asPolygon);
  });
  test("Converting BBox to GeoJSON feature should return a Feature GeoJSON, with a geometry with 5 coordinates, sw, nw, ne, se, and sw again and the embedded properties object", () => {
    const feature = BBoxToGeoJSONFeature(testBBox, {
      test: "testValue",
    });

    expect(feature).toStrictEqual(asFeature);
  });

  test("A GeoJSON shaped as a rectangle polygon BBox should be the same as the [minLon, minLat, maxLon, maxLat] of the first four coordinates", () => {
    const asBBox = getGeoJSONBBox(asPolygon);

    expect(asBBox).toStrictEqual(testBBox);
  });

  test("The BBox representation of a WKT should be equal to the representation of the BBox of its GeoJSON representation", () => {
    const asWkt = geojsonToWkt(asPolygon);
    const wktBBox = getWKTBBox(asWkt);
    const geojsonBBox = getGeoJSONBBox(asPolygon);

    expect(wktBBox).toStrictEqual(geojsonBBox);
  });

  test("The SQL sentence generator should return 4 statements according to minLon, minLat, maxLon, maxLat", () => {
    const sql = getBBoxSQLSentence(testBBox, "latitude", "longitude");

    expect(sql).toBe(
      `AND latitude <= ${maxLat} AND latitude >= ${minLat} AND longitude <= ${maxLon} AND longitude >= ${minLon}`,
    );
  });

  test("The BBox of a geohash should be the same as the BBox of the GeoJSON feature representation of the geohash", () => {
    const geohash = "ezy";
    const geohashBBox = getGeohashBBox(geohash);
    const featureBBox = turfBbox(geohashToPolygonFeature(geohash));

    expect(geohashBBox).toStrictEqual(featureBBox);
  });

  test("The BBox of a dataset should be the same as the domains of latitude and longitude mapped arrays", () => {
    expect(
      getDatasetBBox(dataset, {
        latitudeProp: "latitude",
        longitudeProp: "longitude",
      }),
    ).toStrictEqual([2, -5, 19, 2]);
  });

  test("The BBox of a dataset should be the same as the domains of latitude and longitude mapped arrays, using accesor functions", () => {
    expect(
      getDatasetBBox(dataset, {
        latitudeAccessor: (item: DatasetItem) => item.latitude,
        longitudeAccessor: (item: DatasetItem) => item.longitude,
      }),
    ).toStrictEqual([2, -5, 19, 2]);
  });

  test("A BBox contained in another one should return true for isBBoxInsideBBox method", () => {
    expect(
      isBBoxInsideBBox(
        [-3.933105, 39.783213, -2.823486, 40.538852],
        [-4.570313, 39.376772, -2.27417, 40.930115],
      ),
    ).toBe(true);
  });

  test("A bigger BBox should not be contained in smaller BBox", () => {
    expect(
      isBBoxInsideBBox(
        [-4.570313, 39.376772, -2.27417, 40.930115],
        [-3.933105, 39.783213, -2.823486, 40.538852],
      ),
    ).toBe(false);
  });

  test("Two intersecting BBoxes should not be contained one another", () => {
    expect(
      isBBoxInsideBBox(
        [-4.570313, 39.376772, -2.27417, 40.930115],
        [-3.054199, 40.229218, -1.230469, 41.302571],
      ),
    ).toBe(false);
  });

  test("A point inside a BBox should return true for isPointInsideBBox method", () => {
    expect(
      isPointInsideBBox(
        {
          latitude: 40.1,
          longitude: -4,
        },
        [-4.570313, 39.376772, -2.27417, 40.930115],
      ),
    ).toBe(true);
  });

  test("A point outside a BBox should return false for isPointInsideBBox method", () => {
    expect(
      isPointInsideBBox(
        {
          latitude: 5,
          longitude: -4,
        },
        [-4.570313, 39.376772, -2.27417, 40.930115],
      ),
    ).toBe(false);
  });

  test("The geohashes inside should return no duplicates", () => {
    const geohashesInside = getGeohashesInBBox(
      [-47.94433593750001, 22.187404991398786, 37.17773437500001, 59.77852198502987],
      2,
    );

    const counter: Record<string, number> = {};

    const count = geohashesInside.reduce((agg, geohash) => {
      if (agg[geohash]) {
        agg[geohash]++;
      } else {
        agg[geohash] = 1;
      }

      return agg;
    }, counter);

    expect(Math.max(...Object.values(count))).toBe(1);
  });

  test("The geohashes inside a big enough area should be more than 0", () => {
    const geohashesInside = getGeohashesInBBox(
      [-3.738152, 40.431167, -3.73592, 40.432625],
      8,
      true,
    );

    expect(geohashesInside.length).toBeGreaterThanOrEqual(1);
  });

  test("Test PostGIS methods", () => {
    const sentence = getBBoxPostGISSentence(testBBox);
    const { sw, se, ne, nw } = enforceLonLatCorners(bboxCorners);

    expect(sentence).toBe(
      `ST_MAKEPOLYGON(ST_MAKELINE([ST_GEOGPOINT(${sw.toString()}),ST_GEOGPOINT(${nw.toString()}),ST_GEOGPOINT(${ne.toString()}),ST_GEOGPOINT(${se.toString()})]))`,
    );
  });
});

const outer: BBox = [0, 0, 10, 10];

describe("doBBoxesIntersect checks", () => {
  test("should return true when they partially overlap", () => {
    const other: BBox = [5, 5, 15, 15];
    expect(doBBoxesIntersect(outer, other)).toBe(true);
  });

  test("should return true when one is completely inside the other", () => {
    const other: BBox = [2, 2, 5, 5];
    expect(doBBoxesIntersect(outer, other)).toBe(true);
  });

  test("should return false when they do not overlap at all", () => {
    const other: BBox = [11, 11, 20, 20];
    expect(doBBoxesIntersect(outer, other)).toBe(false);
  });

  test("should return true when they only touch at the edge", () => {
    const other: BBox = [10, 0, 20, 10];
    expect(doBBoxesIntersect(outer, other)).toBe(true);
  });
});

describe("getDatasetBBox edge cases", () => {
  const dataset = [
    { latitude: 1, longitude: 2, pos: { lat: 10, lon: 20 } },
    { latitude: -5, longitude: 19, pos: { lat: -50, lon: 190 } },
  ];

  test("should use latitude/longitude props by default", () => {
    expect(getDatasetBBox(dataset)).toStrictEqual([2, -5, 19, 1]);
  });

  test("should fall back to latitude/longitude props when options are empty", () => {
    expect(getDatasetBBox(dataset, {})).toStrictEqual([2, -5, 19, 1]);
  });

  test("should support nested property paths", () => {
    expect(
      getDatasetBBox(dataset, { latitudeProp: "pos.lat", longitudeProp: "pos.lon" }),
    ).toStrictEqual([20, -50, 190, 10]);
  });

  test("should return the whole world for an empty dataset", () => {
    expect(getDatasetBBox([])).toStrictEqual([-180, -90, 180, 90]);
  });
});

describe("BBox validation", () => {
  test("should throw if the BBox is not an array", () => {
    expect(() => BBoxToWKT("not a bbox" as unknown as BBox)).toThrow("BBox should be an array");
  });

  test("should throw if the BBox does not have 4 coordinates", () => {
    expect(() => BBoxToGeoJSONPolygon([1, 2, 3] as unknown as BBox)).toThrow(
      "BBox should have 4 coordinates [minLon, minLat, maxLon, maxLat]",
    );
    expect(() => getBBoxSQLSentence([1, 2, 3] as unknown as BBox, "lat", "lon")).toThrow();
  });
});
