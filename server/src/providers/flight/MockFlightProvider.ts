import { IFlightProvider, FlightData } from '../types.js';

export class MockFlightProvider implements IFlightProvider {
  async searchFlights(origin: string, destination: string, date: Date): Promise<FlightData[]> {
    const flightDate = new Date(date);
    flightDate.setHours(10, 0, 0, 0);

    const arrDate = new Date(flightDate);
    arrDate.setHours(12, 15, 0, 0);

    return [
      {
        flightNo: 'AI-2709',
        carrier: 'Air India',
        origin: origin.toUpperCase(),
        destination: destination.toUpperCase(),
        departure: flightDate,
        arrival: arrDate,
        status: 'scheduled',
        gate: 'T3 - Gate 12',
        delayMinutes: 0
      },
      {
        flightNo: '6E-5191',
        carrier: 'IndiGo',
        origin: origin.toUpperCase(),
        destination: destination.toUpperCase(),
        departure: new Date(flightDate.getTime() + 4 * 60 * 60 * 1000),
        arrival: new Date(arrDate.getTime() + 4 * 60 * 60 * 1000),
        status: 'scheduled',
        gate: 'Gate 4B',
        delayMinutes: 0
      }
    ];
  }

  async getFlightDetails(flightNo: string, date: Date): Promise<FlightData | null> {
    const depTime = new Date(date);
    depTime.setHours(14, 30, 0, 0);
    const arrTime = new Date(depTime);
    arrTime.setHours(16, 45, 0, 0);

    const statuses: { [key: string]: 'scheduled' | 'delayed' | 'cancelled' | 'completed' } = {
      'AI-2709': 'cancelled',
      '6E-5191': 'scheduled'
    };

    return {
      flightNo,
      carrier: flightNo.startsWith('AI') ? 'Air India' : 'IndiGo',
      origin: 'DEL',
      destination: 'CCU',
      departure: depTime,
      arrival: arrTime,
      status: statuses[flightNo] || 'scheduled',
      gate: 'Gate 10',
      delayMinutes: flightNo === 'AI-2709' ? 0 : 0
    };
  }
}

export const mockFlightProvider = new MockFlightProvider();
