import { IWeatherProvider, WeatherData } from '../types.js';

export class MockWeatherProvider implements IWeatherProvider {
  async getWeather(location: string): Promise<WeatherData> {
    const loc = location.toUpperCase();
    if (loc.includes('CCU') || loc.includes('KOLKATA')) {
      return {
        temperature: 28,
        condition: 'humid_visibility_warnings',
        precipitation: 1.5,
        windSpeed: 12,
        visibility: 3000,
        severity: 'moderate',
        message: 'Kolkata region reports visibility restrictions on runways.'
      };
    }

    return {
      temperature: 24,
      condition: 'clear_sky',
      precipitation: 0,
      windSpeed: 8,
      visibility: 10000,
      severity: 'clear',
      message: 'Weather conditions within seasonal thresholds. Safe operation expected.'
    };
  }
}

export const mockWeatherProvider = new MockWeatherProvider();
