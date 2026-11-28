import * as Location from 'expo-location';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

// Known Peshawar locality reference benchmarks for precision fallback
export const PESHAWAR_COORDINATES: Record<string, Coordinates> = {
  'Hayatabad Phase 1': { latitude: 33.9872, longitude: 71.4428 },
  'Hayatabad Phase 2': { latitude: 33.9815, longitude: 71.432 },
  'Hayatabad Phase 3': { latitude: 33.978, longitude: 71.425 },
  'Hayatabad Phase 6': { latitude: 33.965, longitude: 71.412 },
  'University Town': { latitude: 34.004, longitude: 71.503 },
  'Saddar Bazar': { latitude: 34.0075, longitude: 71.545 },
  'Peshawar Cantt': { latitude: 34.009, longitude: 71.538 },
  'Gulbahar Colony': { latitude: 34.015, longitude: 71.582 },
  'Ring Road / Warsak Road': { latitude: 34.035, longitude: 71.52 },
};

export const LocationService = {
  /**
   * Request location permission and get current device coordinates
   */
  async getCurrentLocation(): Promise<Coordinates | null> {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        return null;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      return {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
    } catch (err) {
      console.warn('getCurrentLocation error:', err);
      return null;
    }
  },

  /**
   * Resolve locality name into benchmark coordinates
   */
  getCoordinatesForLocality(localityName: string): Coordinates {
    for (const [key, coords] of Object.entries(PESHAWAR_COORDINATES)) {
      if (localityName.toLowerCase().includes(key.toLowerCase())) {
        return coords;
      }
    }
    // Default Hayatabad Center
    return { latitude: 33.9815, longitude: 71.432 };
  },

  /**
   * Haversine formula to compute distance between two GPS coordinates in kilometers
   */
  calculateDistanceKm(from: Coordinates, to: Coordinates): number {
    const R = 6371; // Earth radius in km
    const dLat = ((to.latitude - from.latitude) * Math.PI) / 180;
    const dLon = ((to.longitude - from.longitude) * Math.PI) / 180;

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((from.latitude * Math.PI) / 180) *
        Math.cos((to.latitude * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const dist = R * c;
    return Math.round(dist * 10) / 10;
  },

  /**
   * Get human-readable distance from technician locality to customer booking
   */
  getFormattedDistance(technicianLocality: string, bookingLocality: string): string {
    const fromCoords = this.getCoordinatesForLocality(technicianLocality);
    const toCoords = this.getCoordinatesForLocality(bookingLocality);
    const distanceKm = this.calculateDistanceKm(fromCoords, toCoords);

    if (distanceKm < 0.5) {
      return 'Within 500m (Very Close)';
    }
    return `${distanceKm} km away`;
  },
};
