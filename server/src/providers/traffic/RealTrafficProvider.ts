import { ITrafficProvider, TrafficData } from '../types.js';
import { providerHealthTracker } from '../ProviderHealthTracker.js';

export class RealTrafficProvider implements ITrafficProvider {
  private getApiKey(): string {
    return process.env.TOMTOM_API_KEY || '';
  }

  async getTraffic(coords: [number, number]): Promise<TrafficData> {
    const startTime = Date.now();
    const apiKey = this.getApiKey();

    if (!apiKey) {
      providerHealthTracker.updateStatus('TomTom Traffic', 'CONFIGURATION_ERROR', 'Missing TOMTOM_API_KEY environment variable');
      throw new Error('TomTom Traffic API key not configured');
    }

    // TomTom format: lat,lon
    const url = `https://api.tomtom.com/traffic/services/4/flowSegmentData/absolute/10/json?point=${coords[0]},${coords[1]}&key=${apiKey}`;

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`TomTom Traffic returned status ${response.status}`);
      }

      const data = await response.json();
      if (!data.flowSegmentData) {
        throw new Error('Invalid response structure from TomTom Traffic');
      }

      const flow = data.flowSegmentData;
      const speed = flow.currentSpeed || 40;
      const freeSpeed = flow.freeFlowSpeed || 50;

      // Classify traffic level based on speed ratio
      const ratio = speed / freeSpeed;
      let level: 'low' | 'moderate' | 'heavy' | 'blocked' = 'low';
      let delayMin = 0;

      if (ratio < 0.2) {
        level = 'blocked';
        delayMin = 15;
      } else if (ratio < 0.5) {
        level = 'heavy';
        delayMin = 8;
      } else if (ratio < 0.8) {
        level = 'moderate';
        delayMin = 3;
      }

      const trafficData: TrafficData = {
        level,
        delayMin,
        speedKmph: Math.round(speed * 3.6) // translate from m/s to km/h if needed, TomTom absolute flow is in km/h or mph. TomTom is in km/h by default in metric
      };

      providerHealthTracker.updateStatus('TomTom Traffic', 'AVAILABLE', undefined, Date.now() - startTime);

      return trafficData;
    } catch (err: any) {
      if (err.message.includes('API key')) {
        providerHealthTracker.updateStatus('TomTom Traffic', 'CONFIGURATION_ERROR', err.message);
      } else {
        providerHealthTracker.updateStatus('TomTom Traffic', 'UNAVAILABLE', err.message);
      }
      throw err;
    }
  }
}

export const realTrafficProvider = new RealTrafficProvider();
