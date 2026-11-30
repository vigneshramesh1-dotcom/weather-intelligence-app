import type {
  CurrentWeather,
  DailyForecastDay,
  GeocodingApiResponse,
  GeocodingLocation,
  HourlyPoint,
  WeatherData,
} from '../types/weather';

const GEOCODING_ENDPOINT = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_ENDPOINT = 'https://api.open-meteo.com/v1/forecast';

interface RawForecastResponse {
  latitude: number;
  longitude: number;
  elevation: number;
  timezone: string;
  timezone_abbreviation: string;
  utc_offset_seconds: number;
  current: CurrentWeather;
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
    precipitation_probability_max: number[];
    wind_speed_10m_max: number[];
    uv_index_max: number[];
    sunrise: string[];
    sunset: string[];
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    precipitation_probability: number[];
    weather_code: number[];
    is_day: number[];
  };
}

export async function searchCities(
  query: string,
  signal?: AbortSignal
): Promise<GeocodingLocation[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }

  const params = new URLSearchParams({
    name: trimmed,
    count: '6',
    language: 'en',
    format: 'json',
  });

  const response = await fetch(`${GEOCODING_ENDPOINT}?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Geocoding service responded with status ${response.status}`);
  }

  const data = (await response.json()) as GeocodingApiResponse;
  return Array.isArray(data.results) ? data.results : [];
}

export async function fetchWeatherForecast(
  latitude: number,
  longitude: number,
  signal?: AbortSignal
): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'rain',
      'weather_code',
      'wind_speed_10m',
      'wind_direction_10m',
    ].join(','),
    hourly: ['temperature_2m', 'precipitation_probability', 'weather_code', 'is_day'].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
      'uv_index_max',
      'sunrise',
      'sunset',
    ].join(','),
    timezone: 'auto',
    forecast_days: '7',
  });

  const response = await fetch(`${FORECAST_ENDPOINT}?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Forecast service responded with status ${response.status}`);
  }

  const raw = (await response.json()) as RawForecastResponse;

  const daily: DailyForecastDay[] = raw.daily.time.map((date, idx) => ({
    date,
    weatherCode: raw.daily.weather_code[idx] ?? 0,
    tempMax: raw.daily.temperature_2m_max[idx] ?? 0,
    tempMin: raw.daily.temperature_2m_min[idx] ?? 0,
    precipitationSum: raw.daily.precipitation_sum[idx] ?? 0,
    precipitationProbabilityMax: raw.daily.precipitation_probability_max[idx] ?? 0,
    windSpeedMax: raw.daily.wind_speed_10m_max[idx] ?? 0,
    uvIndexMax: raw.daily.uv_index_max[idx] ?? 0,
    sunrise: raw.daily.sunrise[idx] ?? '',
    sunset: raw.daily.sunset[idx] ?? '',
  }));

  // Slice next 24 hours starting from the current local hour
  const currentHourPrefix = raw.current.time.slice(0, 13); // e.g. "2026-11-30T09"
  const startIdx = Math.max(
    0,
    raw.hourly.time.findIndex((t) => t.startsWith(currentHourPrefix))
  );

  const hourly: HourlyPoint[] = raw.hourly.time
    .slice(startIdx, startIdx + 24)
    .map((time, offset) => {
      const idx = startIdx + offset;
      return {
        time,
        temperature: raw.hourly.temperature_2m[idx] ?? 0,
        precipitationProbability: raw.hourly.precipitation_probability[idx] ?? 0,
        weatherCode: raw.hourly.weather_code[idx] ?? 0,
        isDay: (raw.hourly.is_day[idx] ?? 1) === 1,
      };
    });

  return {
    latitude: raw.latitude,
    longitude: raw.longitude,
    elevation: raw.elevation,
    timezone: raw.timezone,
    timezoneAbbreviation: raw.timezone_abbreviation,
    utcOffsetSeconds: raw.utc_offset_seconds,
    current: raw.current,
    daily,
    hourly,
  };
}
