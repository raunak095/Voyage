import { ITrainProvider, TrainData } from '../types.js';

export class MockTrainProvider implements ITrainProvider {
  async searchTrains(origin: string, destination: string, date: Date): Promise<TrainData[]> {
    const depTime = new Date(date);
    depTime.setHours(9, 0, 0, 0);
    const arrTime = new Date(depTime.getTime() + 3 * 60 * 60 * 1000); // 3h train

    return [
      {
        trainNo: 'DECCAN-EXP-11007',
        carrier: 'Indian Railways',
        origin: origin.toUpperCase(),
        destination: destination.toUpperCase(),
        departure: depTime,
        arrival: arrTime,
        platform: 'Platform 8',
        status: 'delayed',
        delayMinutes: 45
      }
    ];
  }

  async getTrainDetails(trainNo: string, date: Date): Promise<TrainData | null> {
    const depTime = new Date(date);
    depTime.setHours(9, 0, 0, 0);
    const arrTime = new Date(depTime.getTime() + 3 * 60 * 60 * 1000);

    return {
      trainNo,
      carrier: 'Indian Railways',
      origin: 'BCT',
      destination: 'PUNE',
      departure: depTime,
      arrival: arrTime,
      platform: 'Platform 8',
      status: trainNo === 'DECCAN-EXP-11007' ? 'delayed' : 'scheduled',
      delayMinutes: trainNo === 'DECCAN-EXP-11007' ? 45 : 0
    };
  }
}

export const mockTrainProvider = new MockTrainProvider();
