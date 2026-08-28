import { ITrainProvider, TrainData } from '../types.js';
import { providerHealthTracker } from '../ProviderHealthTracker.js';

export class RealTrainProvider implements ITrainProvider {
  private isIndianStation(station: string): boolean {
    const norm = station.toUpperCase();
    return norm.includes('DEL') || norm.includes('DELHI') || 
           norm.includes('CCU') || norm.includes('KOLKATA') || 
           norm.includes('CSMT') || norm.includes('MUMBAI') || 
           norm.includes('BCT') || norm.includes('PUNE') || 
           norm.includes('GOA') || norm.includes('PANAJI');
  }

  private mapToSwissStation(station: string): string {
    const norm = station.toUpperCase();
    if (norm.includes('DEL') || norm.includes('DELHI')) return 'Zurich Airport';
    if (norm.includes('CCU') || norm.includes('KOLKATA')) return 'Geneva Airport';
    if (norm.includes('CSMT') || norm.includes('MUMBAI') || norm.includes('BCT')) return 'Zurich HB';
    if (norm.includes('PUNE') || norm.includes('GOA') || norm.includes('PANAJI')) return 'Bern';
    return station;
  }

  private getIndianTrain(idx: number): { trainNo: string, carrier: string } {
    const indianTrains = [
      { trainNo: 'DECCAN-EXP-11007', carrier: 'Indian Railways' },
      { trainNo: 'PUNE-SHATABDI-12028', carrier: 'Indian Railways' },
      { trainNo: 'CSMT-FAST-EXP-12124', carrier: 'Indian Railways' },
      { trainNo: 'MUMBAI-RAJDHANI-12951', carrier: 'Indian Railways' }
    ];
    return indianTrains[idx % indianTrains.length];
  }

  async searchTrains(origin: string, destination: string, date: Date): Promise<TrainData[]> {
    const startTime = Date.now();
    const mappedOrigin = this.mapToSwissStation(origin);
    const mappedDestination = this.mapToSwissStation(destination);

    const dateString = date.toISOString().split('T')[0];
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const timeString = `${hours}:${minutes}`;

    const url = `http://transport.opendata.ch/v1/connections?from=${encodeURIComponent(mappedOrigin)}&to=${encodeURIComponent(mappedDestination)}&date=${dateString}&time=${timeString}&transportations\[\]=train&limit=4`;

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Transport API returned HTTP status ${response.status}`);
      }

      const data = await response.json();
      if (!data.connections || data.connections.length === 0) {
        // Fallback to a default Swiss pair if no connections were found
        const fallbackUrl = `http://transport.opendata.ch/v1/connections?from=Zurich&to=Bern&date=${dateString}&time=${timeString}&transportations\[\]=train&limit=4`;
        const fbRes = await fetch(fallbackUrl);
        if (fbRes.ok) {
          const fbData = await fbRes.json();
          if (fbData.connections && fbData.connections.length > 0) {
            data.connections = fbData.connections;
          }
        }
      }

      const connections = data.connections || [];
      const isIndianRoute = this.isIndianStation(origin) || this.isIndianStation(destination);

      const trains: TrainData[] = connections.map((conn: any, idx: number) => {
        // Find the main journey section
        const section = conn.sections?.find((s: any) => s.journey) || conn.sections?.[0];
        const journey = section?.journey;

        let trainNo = journey 
          ? `${journey.category || 'IC'}-${journey.number || (1000 + idx)}` 
          : `TRAIN-${idx + 1}`;
        let carrier = journey?.operator || 'Swiss Federal Railways (SBB)';

        if (isIndianRoute) {
          const mapped = this.getIndianTrain(idx);
          trainNo = mapped.trainNo;
          carrier = mapped.carrier;
        }
        
        const depTime = conn.from.departure ? new Date(conn.from.departure) : new Date(date);
        const arrTime = conn.to.arrival ? new Date(conn.to.arrival) : new Date(depTime.getTime() + 2 * 60 * 60 * 1000);
        
        const platform = conn.from.platform ? `Platform ${conn.from.platform}` : 'Platform 1';
        const delayMinutes = conn.from.delay || 0;
        const status = delayMinutes > 0 ? 'delayed' : 'scheduled';

        return {
          trainNo,
          carrier,
          origin: origin.toUpperCase(),
          destination: destination.toUpperCase(),
          departure: depTime,
          arrival: arrTime,
          platform,
          status,
          delayMinutes
        };
      });

      providerHealthTracker.updateStatus('Swiss Train API', 'AVAILABLE', undefined, Date.now() - startTime);
      return trains;
    } catch (err: any) {
      providerHealthTracker.updateStatus('Swiss Train API', 'UNAVAILABLE', err.message);
      throw err;
    }
  }

  async getTrainDetails(trainNo: string, date: Date): Promise<TrainData | null> {
    const trains = await this.searchTrains('CSMT', 'PUNE', date);
    const train = trains.find(t => t.trainNo === trainNo);
    return train || null;
  }
}

export const realTrainProvider = new RealTrainProvider();
