export interface TransitStatus {
  id: string;
  carrier: string;
  status: 'scheduled' | 'delayed' | 'cancelled' | 'completed';
  gate?: string;
  platform?: string;
  delayMinutes?: number;
  message?: string;
}

export class TravelStatusProvider {
  // Simulates fetching live transit metrics from APIs like Google Flights or SerpApi
  async getLiveStatus(transitId: string, type: string): Promise<TransitStatus> {
    // Basic mock telemetry database
    const seedStatuses: { [key: string]: TransitStatus } = {
      'AI-2709': { id: 'AI-2709', carrier: 'Air India', status: 'cancelled', gate: 'Gate T3-12', message: 'Cancelled due to heavy inbound visibility restrictions.' },
      '6E-5191': { id: '6E-5191', carrier: 'IndiGo', status: 'scheduled', gate: 'Gate 4B' },
      'DECCAN-EXP-11007': { id: 'DECCAN-EXP-11007', carrier: 'Indian Railways', status: 'delayed', delayMinutes: 45, platform: 'Platform 8', message: 'Delayed 45 minutes due to signal overhead works.' }
    };

    if (seedStatuses[transitId]) {
      return seedStatuses[transitId];
    }

    return {
      id: transitId,
      carrier: 'Carrier Transit',
      status: 'scheduled'
    };
  }

  // Fetch local weather feeds
  async getAdvisoryWeather(destinationCode: string): Promise<string> {
    const advisories: { [key: string]: string } = {
      'CCU': 'Kolkata region reports high levels of atmospheric moisture. Moderate visibility warnings on taxiways.',
      'DEL': 'New Delhi region clear. Minor holding loops active for runway 29.',
      'GOI': 'Goa region reporting scattered showers. Local transit links open.'
    };

    const code = destinationCode.toUpperCase().match(/[A-Z]{3}/)?.[0] || 'GEN';
    return advisories[code] || 'Weather conditions within seasonal thresholds. Safe operation expected.';
  }
}

export const travelStatusProvider = new TravelStatusProvider();
