export interface FlightData {
  flightNo: string;
  carrier: string;
  origin: string;
  destination: string;
  departure: Date;
  arrival: Date;
  status: 'scheduled' | 'delayed' | 'cancelled' | 'completed';
  gate: string;
  delayMinutes: number;
}

export interface TrainData {
  trainNo: string;
  carrier: string;
  origin: string;
  destination: string;
  departure: Date;
  arrival: Date;
  platform: string;
  status: 'scheduled' | 'delayed' | 'cancelled' | 'completed';
  delayMinutes: number;
}

export interface BusData {
  busNo: string;
  operator: string;
  origin: string;
  destination: string;
  departure: Date;
  arrival: Date;
  platformOrBay: string;
  status: 'scheduled' | 'delayed' | 'cancelled' | 'completed';
  delayMinutes: number;
}

export interface HotelData {
  hotelId: string;
  name: string;
  address: string;
  latitude?: number;
  longitude?: number;
  price: number;
  currency: string;
  available: boolean;
}

export interface RouteData {
  distanceKm: number;
  durationMin: number;
  mode: 'walking' | 'driving' | 'transit';
  geometry?: string; // polyline or geojson
}

export interface WeatherData {
  temperature: number;
  condition: string;
  precipitation: number; // in mm
  windSpeed: number; // in km/h
  visibility: number; // in meters
  severity: 'clear' | 'minor' | 'moderate' | 'severe';
  message: string;
}

export interface TrafficData {
  level: 'low' | 'moderate' | 'heavy' | 'blocked';
  delayMin: number;
  speedKmph: number;
}

// Provider interface abstractions
export interface IFlightProvider {
  searchFlights(origin: string, destination: string, date: Date): Promise<FlightData[]>;
  getFlightDetails(flightNo: string, date: Date): Promise<FlightData | null>;
}

export interface ITrainProvider {
  searchTrains(origin: string, destination: string, date: Date): Promise<TrainData[]>;
  getTrainDetails(trainNo: string, date: Date): Promise<TrainData | null>;
}

export interface IBusProvider {
  searchBuses(origin: string, destination: string, date: Date): Promise<BusData[]>;
}

export interface IHotelProvider {
  searchHotels(city: string, checkInDate: Date, checkOutDate: Date): Promise<HotelData[]>;
}

export interface IMapsProvider {
  getRoute(originCoords: [number, number], destCoords: [number, number], mode?: 'walking' | 'driving'): Promise<RouteData>;
}

export interface IWeatherProvider {
  getWeather(location: string): Promise<WeatherData>;
}

export interface ITrafficProvider {
  getTraffic(coords: [number, number]): Promise<TrafficData>;
}

// Provider Health State
export type ProviderHealth = 'AVAILABLE' | 'UNAVAILABLE' | 'CONFIGURATION_ERROR' | 'RATE_LIMITED' | 'DEGRADED';
export interface ProviderStatus {
  name: string;
  health: ProviderHealth;
  lastChecked: Date;
  latencyMs?: number;
  errorMessage?: string;
}
