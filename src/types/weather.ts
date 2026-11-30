export type UnitSystem = 'metric' | 'imperial';

export interface GeocodingLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  timezone?: string;
  population?: number;
}

export interface GeocodingApiResponse {
  results?: GeocodingLocation[];
  generationtime_ms?: number;
}

export interface CurrentWeather {
  time: string;
  interval: number;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  is_day: number;
  precipitation: number;
  rain: number;
  weather_code: number;
  wind_speed_10m: number;
  wind_direction_10m: number;
}

export interface DailyForecastDay {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  precipitationSum: number;
  precipitationProbabilityMax: number;
  windSpeedMax: number;
  uvIndexMax: number;
  sunrise: string;
  sunset: string;
}

export interface HourlyPoint {
  time: string;
  temperature: number;
  precipitationProbability: number;
  weatherCode: number;
  isDay: boolean;
}

export interface WeatherData {
  latitude: number;
  longitude: number;
  elevation: number;
  timezone: string;
  timezoneAbbreviation: string;
  utcOffsetSeconds: number;
  current: CurrentWeather;
  daily: DailyForecastDay[];
  hourly: HourlyPoint[];
}

export type RecommendationKind = 'umbrella' | 'hydration' | 'outdoor';
export type RecommendationPriority = 'action' | 'favorable' | 'neutral';

export interface PlanningRecommendation {
  id: RecommendationKind;
  title: string;
  statusLabel: string;
  priority: RecommendationPriority;
  summary: string;
  detail: string;
  triggered: boolean;
}

export interface WeatherSearchError {
  kind: 'empty' | 'not_found' | 'network';
  message: string;
  query?: string;
}
