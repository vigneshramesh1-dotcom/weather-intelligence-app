import { Compass, Droplets, Sunrise, Sunset, Wind } from 'lucide-react';
import type { GeocodingLocation, UnitSystem, WeatherData } from '../types/weather';
import {
  degreesToCompass,
  formatCoordinates,
  formatPrecipitation,
  formatTempValue,
  formatWindSpeed,
  getWeatherCodeInfo,
  tempUnitSymbol,
  windUnitSymbol,
} from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherPanelProps {
  location: GeocodingLocation;
  weather: WeatherData;
  unit: UnitSystem;
}

function formatLocalTime(isoTime: string): string {
  // Open-Meteo returns local wall-clock ISO string like "2026-11-30T10:15" when timezone=auto
  const [, timePart] = isoTime.split('T');
  return timePart ? timePart.slice(0, 5) : isoTime;
}

function formatLocalDate(isoTime: string): string {
  const [datePart] = isoTime.split('T');
  if (!datePart) return '';
  const [year, month, day] = datePart.split('-').map(Number);
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function CurrentWeatherPanel({
  location,
  weather,
  unit,
}: CurrentWeatherPanelProps) {
  const { current, daily } = weather;
  const today = daily[0];
  const condition = getWeatherCodeInfo(current.weather_code);
  const compass = degreesToCompass(current.wind_direction_10m);
  const unitSym = tempUnitSymbol(unit);

  const regionParts = [location.admin1, location.country].filter(Boolean).join(', ');
  const elevationLabel =
    typeof weather.elevation === 'number' ? `Elev. ${Math.round(weather.elevation)} m` : null;

  return (
    <section
      id="overview"
      aria-labelledby="current-city-heading"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 font-mono tabular-nums">
              <span>{formatCoordinates(weather.latitude, weather.longitude)}</span>
              {elevationLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{elevationLabel}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>
                {formatLocalDate(current.time)} · {formatLocalTime(current.time)}{' '}
                {weather.timezoneAbbreviation}
              </span>
            </div>

            <h1
              id="current-city-heading"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance"
            >
              {location.name}
              {regionParts && (
                <span className="font-normal text-slate-500 text-xl sm:text-2xl ml-2.5">
                  {regionParts}
                </span>
              )}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-6 sm:gap-8 pt-1">
            <div className="flex items-start">
              <span className="font-mono tabular-nums text-6xl sm:text-7xl font-semibold tracking-tight text-slate-900 leading-none">
                {formatTempValue(current.temperature_2m, unit, 1)}
              </span>
              <span className="font-mono text-lg sm:text-xl font-medium text-slate-500 ml-1.5 mt-1">
                {unitSym}
              </span>
            </div>

            <div className="flex items-center gap-3.5 pl-0 sm:pl-6 sm:border-l border-slate-200">
              <div className="w-12 h-12 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
                <WeatherIcon code={current.weather_code} isDay={current.is_day === 1} size={28} />
              </div>
              <div>
                <p className="text-lg font-semibold text-slate-900 leading-snug">
                  {condition.label}
                </p>
                <p className="text-sm text-slate-500 font-mono tabular-nums">
                  Feels like {formatTempValue(current.apparent_temperature, unit, 1)}
                  {unitSym}
                  {today && (
                    <>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      H {formatTempValue(today.tempMax, unit, 0)}
                      {unitSym} / L {formatTempValue(today.tempMin, unit, 0)}
                      {unitSym}
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 border border-slate-200 rounded-lg divide-x divide-y divide-slate-200 bg-slate-50/50">
          <div className="p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Wind size={14} className="text-slate-400" aria-hidden="true" />
              <span>Wind speed</span>
            </div>
            <p className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
              {formatWindSpeed(current.wind_speed_10m, unit)}
              <span className="text-xs font-normal text-slate-500 ml-1">
                {windUnitSymbol(unit)}
              </span>
            </p>
            <p className="text-xs text-slate-500 font-mono tabular-nums flex items-center gap-1">
              <Compass size={12} className="text-slate-400" aria-hidden="true" />
              <span>
                {compass} ({Math.round(current.wind_direction_10m)}°)
              </span>
            </p>
          </div>

          <div className="p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Droplets size={14} className="text-slate-400" aria-hidden="true" />
              <span>Humidity</span>
            </div>
            <p className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
              {Math.round(current.relative_humidity_2m)}
              <span className="text-xs font-normal text-slate-500 ml-1">%</span>
            </p>
            <p className="text-xs text-slate-500 font-mono tabular-nums">
              Rain today: {today ? formatPrecipitation(today.precipitationSum, unit) : '0.0 mm'}
            </p>
          </div>

          <div className="p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Sunrise size={14} className="text-slate-400" aria-hidden="true" />
              <span>Sunrise</span>
            </div>
            <p className="font-mono tabular-nums text-xl font-semibold text-slate-900">
              {today?.sunrise ? formatLocalTime(today.sunrise) : '--:--'}
            </p>
            <p className="text-xs text-slate-500 font-mono tabular-nums">
              UV Peak: {today ? today.uvIndexMax.toFixed(1) : '--'}
            </p>
          </div>

          <div className="p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Sunset size={14} className="text-slate-400" aria-hidden="true" />
              <span>Sunset</span>
            </div>
            <p className="font-mono tabular-nums text-xl font-semibold text-slate-900">
              {today?.sunset ? formatLocalTime(today.sunset) : '--:--'}
            </p>
            <p className="text-xs text-slate-500 font-mono tabular-nums">
              Rain chance: {today ? `${today.precipitationProbabilityMax}%` : '--'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
