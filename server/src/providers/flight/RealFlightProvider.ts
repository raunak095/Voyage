import { IFlightProvider, FlightData } from '../types.js';
import { providerHealthTracker } from '../ProviderHealthTracker.js';

export class RealFlightProvider implements IFlightProvider {
  private getApiKey(): string {
    return process.env.FLIGHT_API_KEY || '';
  }

  async searchFlights(origin: string, destination: string, date: Date): Promise<FlightData[]> {
    const startTime = Date.now();
    const apiKey = this.getApiKey();

    if (!apiKey) {
      providerHealthTracker.updateStatus('Aviationstack Flight', 'CONFIGURATION_ERROR', 'Missing FLIGHT_API_KEY environment variable');
      throw new Error('Aviationstack API key not configured');
    }

    // Omit flight_date parameter to prevent 403 on the Free plan, filter locally instead
    const dateString = date.toISOString().split('T')[0];
    const url = `http://api.aviationstack.com/v1/flights?access_key=${apiKey}&dep_iata=${origin.toUpperCase()}&arr_iata=${destination.toUpperCase()}`;

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Aviationstack returned HTTP status ${response.status}`);
      }

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error.message || 'Aviationstack API Error');
      }

      const rawData = data.data || [];
      // Filter locally by date
      const filtered = rawData.filter((f: any) => !f.flight_date || f.flight_date === dateString);

      const flights: FlightData[] = filtered.map((f: any) => {
        let status: 'scheduled' | 'delayed' | 'cancelled' | 'completed' = 'scheduled';
        if (f.flight_status === 'cancelled') status = 'cancelled';
        else if (f.flight_status === 'active') status = 'scheduled';
        else if (f.flight_status === 'landed') status = 'completed';

        const depTime = f.departure.estimated ? new Date(f.departure.estimated) : new Date(f.departure.scheduled);
        const arrTime = f.arrival.estimated ? new Date(f.arrival.estimated) : new Date(f.arrival.scheduled);

        return {
          flightNo: `${f.airline.iata || ''}${f.flight.number || ''}`,
          carrier: f.airline.name || 'Carrier',
          origin: f.departure.iata || origin,
          destination: f.arrival.iata || destination,
          departure: depTime,
          arrival: arrTime,
          status,
          gate: f.departure.gate || 'TBD',
          delayMinutes: f.departure.delay || 0
        };
      });

      providerHealthTracker.updateStatus('Aviationstack Flight', 'AVAILABLE', undefined, Date.now() - startTime);
      return flights;
    } catch (err: any) {
      if (err.message.includes('API key')) {
        providerHealthTracker.updateStatus('Aviationstack Flight', 'CONFIGURATION_ERROR', err.message);
      } else {
        providerHealthTracker.updateStatus('Aviationstack Flight', 'UNAVAILABLE', err.message);
      }
      throw err;
    }
  }

  async getFlightDetails(flightNo: string, date: Date): Promise<FlightData | null> {
    const flights = await this.searchFlights('DEL', 'CCU', date); // search with standard demo defaults
    const flight = flights.find(f => f.flightNo === flightNo);
    return flight || null;
  }
}

export const realFlightProvider = new RealFlightProvider();
