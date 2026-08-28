import { 
  IFlightProvider, 
  ITrainProvider, 
  IBusProvider, 
  IHotelProvider, 
  IMapsProvider, 
  IWeatherProvider, 
  ITrafficProvider 
} from './types.js';

// Mock Imports
import { mockFlightProvider } from './flight/MockFlightProvider.js';
import { mockTrainProvider } from './train/MockTrainProvider.js';
import { mockBusProvider } from './bus/MockBusProvider.js';
import { mockHotelProvider } from './hotel/MockHotelProvider.js';
import { mockMapsProvider } from './maps/MockMapsProvider.js';
import { mockWeatherProvider } from './weather/MockWeatherProvider.js';
import { mockTrafficProvider } from './traffic/MockTrafficProvider.js';

// Real Imports
import { realFlightProvider } from './flight/RealFlightProvider.js';
import { realTrainProvider } from './train/RealTrainProvider.js';
import { realBusProvider } from './bus/RealBusProvider.js';
import { realHotelProvider } from './hotel/RealHotelProvider.js';
import { realMapsProvider } from './maps/RealMapsProvider.js';
import { realWeatherProvider } from './weather/RealWeatherProvider.js';
import { realTrafficProvider } from './traffic/RealTrafficProvider.js';

export class ProviderFactory {
  private static isLiveMode(): boolean {
    return process.env.DATA_MODE === 'live';
  }

  static getFlightProvider(): IFlightProvider {
    if (this.isLiveMode() && process.env.FLIGHT_API_KEY) {
      return realFlightProvider;
    }
    return mockFlightProvider;
  }

  static getTrainProvider(): ITrainProvider {
    if (this.isLiveMode()) {
      return realTrainProvider;
    }
    return mockTrainProvider;
  }

  static getBusProvider(): IBusProvider {
    if (this.isLiveMode()) {
      return realBusProvider;
    }
    return mockBusProvider;
  }

  static getHotelProvider(): IHotelProvider {
    if (this.isLiveMode()) {
      return realHotelProvider;
    }
    return mockHotelProvider;
  }

  static getMapsProvider(): IMapsProvider {
    // OSRM requires no key, so it works directly in live mode
    if (this.isLiveMode()) {
      return realMapsProvider;
    }
    return mockMapsProvider;
  }

  static getWeatherProvider(): IWeatherProvider {
    // Open-Meteo requires no key, so it works directly in live mode
    if (this.isLiveMode()) {
      return realWeatherProvider;
    }
    return mockWeatherProvider;
  }

  static getTrafficProvider(): ITrafficProvider {
    if (this.isLiveMode() && process.env.TOMTOM_API_KEY) {
      return realTrafficProvider;
    }
    return mockTrafficProvider;
  }
}
