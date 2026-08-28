import { IWeatherProvider, WeatherData } from '../types.js';
import { providerHealthTracker } from '../ProviderHealthTracker.js';

export class RealWeatherProvider implements IWeatherProvider {
  // Map weather codes from Open-Meteo to readable descriptors
  private getConditionDescription(code: number): { condition: string; severity: 'clear' | 'minor' | 'moderate' | 'severe' } {
    if (code === 0) return { condition: 'Clear Sky', severity: 'clear' };
    if (code >= 1 && code <= 3) return { condition: 'Partly Cloudy', severity: 'clear' };
    if (code >= 45 && code <= 48) return { condition: 'Foggy Visibility Hazards', severity: 'minor' };
    if (code >= 51 && code <= 57) return { condition: 'Drizzle', severity: 'minor' };
    if (code >= 61 && code <= 67) return { condition: 'Rain', severity: 'moderate' };
    if (code >= 71 && code <= 77) return { condition: 'Snowfall', severity: 'moderate' };
    if (code >= 80 && code <= 82) return { condition: 'Rain Showers', severity: 'moderate' };
    if (code >= 95 && code <= 99) return { condition: 'Severe Thunderstorm', severity: 'severe' };
    return { condition: 'Unstable Atmospheric Conditions', severity: 'minor' };
  }

  async getWeather(location: string): Promise<WeatherData> {
    const startTime = Date.now();
    try {
      let lat = 22.5726; // Default to Kolkata (CCU)
      let lon = 88.3639;
      let resolvedName = location;

      // Clean geocoding check
      const query = location.match(/[A-Z]{3}/)?.[0] || location;
      const geocodeRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`
      );

      if (geocodeRes.ok) {
        const geoData = await geocodeRes.json();
        if (geoData.results && geoData.results.length > 0) {
          lat = geoData.results[0].latitude;
          lon = geoData.results[0].longitude;
          resolvedName = geoData.results[0].name;
        }
      }

      // Fetch current weather via Open-Meteo
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,showers,snowfall,weather_code,wind_speed_10m,visibility&forecast_days=1`;
      const response = await fetch(weatherUrl);

      if (!response.ok) {
        throw new Error(`Open-Meteo API returned status ${response.status}`);
      }

      const data = await response.json();
      const current = data.current;

      const mapped = this.getConditionDescription(current.weather_code);
      const temp = current.temperature_2m;
      const wind = current.wind_speed_10m;
      const visibility = current.visibility || 10000;
      const precipitation = current.precipitation || 0;

      let message = `${resolvedName} weather is currently ${mapped.condition.toLowerCase()} at ${temp}°C.`;
      if (mapped.severity === 'severe') {
        message += ` WARNING: Heavy thunderstorms present. Expected delays for departing flights.`;
      } else if (visibility < 5000) {
        message += ` Advisory: Visibility reduced to ${Math.round(visibility / 1000)}km. Caution for flight takeoffs.`;
      }

      const weatherData: WeatherData = {
        temperature: temp,
        condition: mapped.condition,
        precipitation,
        windSpeed: wind,
        visibility,
        severity: mapped.severity,
        message
      };

      // Mark health as Available
      providerHealthTracker.updateStatus('Open-Meteo Weather', 'AVAILABLE', undefined, Date.now() - startTime);

      return weatherData;
    } catch (err: any) {
      providerHealthTracker.updateStatus('Open-Meteo Weather', 'UNAVAILABLE', err.message);
      throw err;
    }
  }
}

export const realWeatherProvider = new RealWeatherProvider();
