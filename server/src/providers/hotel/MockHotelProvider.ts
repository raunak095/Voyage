import { IHotelProvider, HotelData } from '../types.js';

export class MockHotelProvider implements IHotelProvider {
  async searchHotels(city: string, checkInDate: Date, checkOutDate: Date): Promise<HotelData[]> {
    return [
      {
        hotelId: 'MOCK-HOTEL-1',
        name: 'The Sojourn Grand',
        address: `12 Main Street, ${city}`,
        latitude: 22.5726,
        longitude: 88.3639,
        price: 4500,
        currency: 'INR',
        available: true
      },
      {
        hotelId: 'MOCK-HOTEL-2',
        name: 'Shield Inn Executive',
        address: `45 Business Boulevard, ${city}`,
        latitude: 22.5800,
        longitude: 88.3700,
        price: 3200,
        currency: 'INR',
        available: true
      }
    ];
  }
}

export const mockHotelProvider = new MockHotelProvider();
