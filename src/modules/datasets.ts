import { Accessors } from '../models/Accessors';
import type { BBoxAsObject } from '../models/BBoxAsObject';
import type { DatasetOptions } from '../models/DatasetOptions';
import type { BBox } from './bbox';

class DefaultDatasetOptions<T> implements DatasetOptions<T> {
  public latitudeProp: string;

  public longitudeProp: string;

  constructor() {
    this.latitudeProp = 'latitude';
    this.longitudeProp = 'longitude';
  }
}

/**
 * Gets the BBox of an array of objects
 *
 * @template T
 * @param {T[]} dataset Dataset to find BBox of
 * @param {DatasetOptions} [datasetOptions=new DefaultDatasetOptions()] Options for defining latitude and longitude props or accessors
 * @return {BBox} The dataset's bbox
 */
export function getDatasetBBox<T>(
  dataset: T[],
  datasetOptions: DatasetOptions<T> = new DefaultDatasetOptions(),
): BBox {
  const accessors = new Accessors(datasetOptions);

  let initializer: BBoxAsObject | null = null;

  for (const item of dataset) {
    if (item == null) {
      continue;
    }

    const latitude = accessors.latitude(item);
    const longitude = accessors.longitude(item);

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      continue;
    }

    if (initializer === null) {
      initializer = {
        minLat: latitude,
        minLon: longitude,
        maxLat: latitude,
        maxLon: longitude,
      };
      continue;
    }

    if (latitude < initializer.minLat) {
      initializer.minLat = latitude;
    }

    if (longitude < initializer.minLon) {
      initializer.minLon = longitude;
    }

    if (latitude > initializer.maxLat) {
      initializer.maxLat = latitude;
    }

    if (longitude > initializer.maxLon) {
      initializer.maxLon = longitude;
    }
  }

  if (initializer !== null) {
    return [
      initializer.minLon,
      initializer.minLat,
      initializer.maxLon,
      initializer.maxLat,
    ];
  }

  const defaultLon = 180;
  const defaultLat = 90;

  return [-defaultLon, -defaultLat, defaultLon, defaultLat];
}
