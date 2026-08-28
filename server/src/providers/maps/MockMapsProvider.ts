import { IMapsProvider, RouteData } from '../types.js';

export class MockMapsProvider implements IMapsProvider {
  async getRoute(originCoords: [number, number], destCoords: [number, number], mode?: 'walking' | 'driving'): Promise<RouteData> {
    return {
      distanceKm: 12.5,
      durationMin: 28,
      mode: mode || 'driving'
    };
  }
}

export const mockMapsProvider = new MockMapsProvider();
