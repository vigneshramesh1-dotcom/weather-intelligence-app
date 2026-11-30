import type { UnitSystem } from '../types/weather';

export type WeatherCategory =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'thunderstorm';

export interface WeatherCodeInfo {
  label: string;
  category: WeatherCategory;
  isRainy: boolean;
  isClear: boolean;
}

const WMO_CODES: Record<number, WeatherCodeInfo> = {
  0: { label: 'Clear sky', category: 'clear', isRainy: false, isClear: true },
  1: { label: 'Mainly clear', category: 'clear', isRainy: false, isClear: true },
  2: { label: 'Partly cloudy', category: 'partly-cloudy', isRainy: false, isClear: false },
  3: { label: 'Overcast', category: 'cloudy', isRainy: false, isClear: false },
  45: { label: 'Fog', category: 'fog', isRainy: false, isClear: false },
  48: { label: 'Depositing rime fog', category: 'fog', isRainy: false, isClear: false },
  51: { label: 'Light drizzle', category: 'drizzle', isRainy: true, isClear: false },
  53: { label: 'Moderate drizzle', category: 'drizzle', isRainy: true, isClear: false },
  55: { label: 'Dense drizzle', category: 'drizzle', isRainy: true, isClear: false },
  56: { label: 'Light freezing drizzle', category: 'drizzle', isRainy: true, isClear: false },
  57: { label: 'Dense freezing drizzle', category: 'drizzle', isRainy: true, isClear: false },
  61: { label: 'Slight rain', category: 'rain', isRainy: true, isClear: false },
  63: { label: 'Moderate rain', category: 'rain', isRainy: true, isClear: false },
  65: { label: 'Heavy rain', category: 'rain', isRainy: true, isClear: false },
  66: { label: 'Light freezing rain', category: 'rain', isRainy: true, isClear: false },
  67: { label: 'Heavy freezing rain', category: 'rain', isRainy: true, isClear: false },
  71: { label: 'Slight snow fall', category: 'snow', isRainy: false, isClear: false },
  73: { label: 'Moderate snow fall', category: 'snow', isRainy: false, isClear: false },
  75: { label: 'Heavy snow fall', category: 'snow', isRainy: false, isClear: false },
  77: { label: 'Snow grains', category: 'snow', isRainy: false, isClear: false },
  80: { label: 'Slight rain showers', category: 'rain', isRainy: true, isClear: false },
  81: { label: 'Moderate rain showers', category: 'rain', isRainy: true, isClear: false },
  82: { label: 'Violent rain showers', category: 'rain', isRainy: true, isClear: false },
  85: { label: 'Slight snow showers', category: 'snow', isRainy: false, isClear: false },
  86: { label: 'Heavy snow showers', category: 'snow', isRainy: false, isClear: false },
  95: { label: 'Thunderstorm', category: 'thunderstorm', isRainy: true, isClear: false },
  96: { label: 'Thunderstorm with slight hail', category: 'thunderstorm', isRainy: true, isClear: false },
  99: { label: 'Thunderstorm with heavy hail', category: 'thunderstorm', isRainy: true, isClear: false },
};

export function getWeatherCodeInfo(code: number): WeatherCodeInfo {
  return (
    WMO_CODES[code] ?? {
      label: 'Variable conditions',
      category: 'cloudy',
      isRainy: false,
      isClear: false,
    }
  );
}

const COMPASS_DIRECTIONS = [
  'N',
  'NNE',
  'NE',
  'ENE',
  'E',
  'ESE',
  'SE',
  'SSE',
  'S',
  'SSW',
  'SW',
  'WSW',
  'W',
  'WNW',
  'NW',
  'NNW',
] as const;

export function degreesToCompass(degrees: number): string {
  const normalized = ((degrees % 360) + 360) % 360;
  const index = Math.round(normalized / 22.5) % 16;
  return COMPASS_DIRECTIONS[index];
}

export function convertTemp(celsius: number, unit: UnitSystem): number {
  if (unit === 'imperial') {
    return (celsius * 9) / 5 + 32;
  }
  return celsius;
}

export function formatTempValue(celsius: number, unit: UnitSystem, decimals = 0): string {
  const val = convertTemp(celsius, unit);
  return val.toFixed(decimals);
}

export function tempUnitSymbol(unit: UnitSystem): string {
  return unit === 'imperial' ? '°F' : '°C';
}

export function convertWind(kmh: number, unit: UnitSystem): number {
  if (unit === 'imperial') {
    return kmh * 0.621371;
  }
  return kmh;
}

export function formatWindSpeed(kmh: number, unit: UnitSystem): string {
  return `${Math.round(convertWind(kmh, unit))}`;
}

export function windUnitSymbol(unit: UnitSystem): string {
  return unit === 'imperial' ? 'mph' : 'km/h';
}

export function formatPrecipitation(mm: number, unit: UnitSystem): string {
  if (unit === 'imperial') {
    const inches = mm * 0.0393701;
    return `${inches.toFixed(2)} in`;
  }
  return `${mm.toFixed(1)} mm`;
}

export function formatCoordinates(lat: number, lon: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}° ${latDir}, ${Math.abs(lon).toFixed(2)}° ${lonDir}`;
}
