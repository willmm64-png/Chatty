// Rough country bounding boxes for restricted countries (lat, lon)
const RESTRICTED_COUNTRIES = {
  china: {
    minLat: 18.2,
    maxLat: 53.5,
    minLon: 73.5,
    maxLon: 135.0,
  },
  russia: {
    minLat: 41.1,
    maxLat: 81.9,
    minLon: 19.6,
    maxLon: 169.6,
  },
  iran: {
    minLat: 24.8,
    maxLat: 39.8,
    minLon: 44.0,
    maxLon: 60.9,
  },
  syria: {
    minLat: 32.3,
    maxLat: 37.3,
    minLon: 35.7,
    maxLon: 42.4,
  },
  northKorea: {
    minLat: 37.5,
    maxLat: 43.0,
    minLon: 124.0,
    maxLon: 130.8,
  },
};

export function isInRestrictedCountry(latitude: number, longitude: number): boolean {
  for (const country of Object.values(RESTRICTED_COUNTRIES)) {
    if (
      latitude >= country.minLat &&
      latitude <= country.maxLat &&
      longitude >= country.minLon &&
      longitude <= country.maxLon
    ) {
      return true;
    }
  }
  return false;
}

export function getRestrictedCountry(latitude: number, longitude: number): string | null {
  for (const [countryName, bounds] of Object.entries(RESTRICTED_COUNTRIES)) {
    if (
      latitude >= bounds.minLat &&
      latitude <= bounds.maxLat &&
      longitude >= bounds.minLon &&
      longitude <= bounds.maxLon
    ) {
      return countryName;
    }
  }
  return null;
}
