import { ITrafficProvider, TrafficData } from '../types.js';

export class MockTrafficProvider implements ITrafficProvider {
  async getTraffic(coords: [number, number]): Promise<TrafficData> {
    return {
      level: 'low',
      delayMin: 0,
      speedKmph: 45
    };
  }
}

export const mockTrafficProvider = new MockTrafficProvider();
