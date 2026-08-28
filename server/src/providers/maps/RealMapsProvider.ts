import { IMapsProvider, RouteData } from '../types.js';
import { providerHealthTracker } from '../ProviderHealthTracker.js';

export class RealMapsProvider implements IMapsProvider {
  async getRoute(originCoords: [number, number], destCoords: [number, number], mode?: 'walking' | 'driving'): Promise<RouteData> {
    const startTime = Date.now();
    const modeString = mode || 'driving';
    
    // OSRM expects: lon,lat;lon,lat
    const coordsString = `${originCoords[1]},${originCoords[0]};${destCoords[1]},${destCoords[0]}`;
    const osrmProfile = modeString === 'walking' ? 'foot' : 'car';
    const url = `http://router.project-osrm.org/route/v1/${osrmProfile}/${coordsString}?overview=false`;

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`OSRM routing API returned status ${response.status}`);
      }

      const data = await response.json();
      if (!data.routes || data.routes.length === 0) {
        throw new Error('No routes returned by OSRM');
      }

      const route = data.routes[0];
      const distanceKm = Number((route.distance / 1000).toFixed(2));
      const durationMin = Math.round(route.duration / 60);

      const routeData: RouteData = {
        distanceKm,
        durationMin,
        mode: modeString
      };

      providerHealthTracker.updateStatus('OSRM Maps', 'AVAILABLE', undefined, Date.now() - startTime);

      return routeData;
    } catch (err: any) {
      providerHealthTracker.updateStatus('OSRM Maps', 'UNAVAILABLE', err.message);
      throw err;
    }
  }
}

export const realMapsProvider = new RealMapsProvider();
