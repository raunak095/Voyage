import { IBusProvider, BusData } from '../types.js';

export class MockBusProvider implements IBusProvider {
  async searchBuses(origin: string, destination: string, date: Date): Promise<BusData[]> {
    const depTime = new Date(date);
    depTime.setHours(13, 0, 0, 0);
    const arrTime = new Date(depTime.getTime() + 6 * 60 * 60 * 1000); // 6h bus

    return [
      {
        busNo: 'KSRTC-GOA-XP',
        operator: 'KSRTC',
        origin: origin.toUpperCase(),
        destination: destination.toUpperCase(),
        departure: depTime,
        arrival: arrTime,
        platformOrBay: 'Bay 4',
        status: 'scheduled',
        delayMinutes: 0
      }
    ];
  }
}

export const mockBusProvider = new MockBusProvider();
