import { useState } from 'react';
import { Droplets, Sunrise, Sunset, Wind } from 'lucide-react';
import type { DailyForecastDay, UnitSystem } from '../types/weather';
import {
  formatPrecipitation,
  formatTempValue,
  formatWindSpeed,
  getWeatherCodeInfo,
  tempUnitSymbol,
  windUnitSymbol,
} from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface ForecastSevenDayProps {
  daily: DailyForecastDay[];
  unit: UnitSystem;
}

function formatDayName(dateStr: string, index: number): { day: string; date: string } {
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(Date.UTC(year, month - 1, day));
  const dayLabel =
    index === 0
      ? 'Today'
      : d.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
  const dateLabel = d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
  return { day: dayLabel, date: dateLabel };
}

function formatClock(isoTime: string): string {
  const [, timePart] = isoTime.split('T');
  return timePart ? timePart.slice(0, 5) : '--:--';
}

export function ForecastSevenDay({ daily, unit }: ForecastSevenDayProps) {
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);

  if (daily.length === 0) return null;

  const weekMin = Math.min(...daily.map((d) => d.tempMin));
  const weekMax = Math.max(...daily.map((d) => d.tempMax));
  const weekSpan = Math.max(1, weekMax - weekMin);
  const unitSym = tempUnitSymbol(unit);

  const safeIdx = selectedDayIdx < daily.length ? selectedDayIdx : 0;
  const selectedDay = daily[safeIdx];
  const selectedDayMeta = formatDayName(selectedDay.date, safeIdx);
  const selectedCondition = getWeatherCodeInfo(selectedDay.weatherCode);

  return (
    <section id="forecast" aria-labelledby="forecast-heading" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
        <h2
          id="forecast-heading"
          className="font-display text-xl font-semibold tracking-tight text-slate-900"
        >
          7-Day Forecast
        </h2>
        <p className="text-xs text-slate-500">
          Select any day card to inspect detailed wind, UV, and solar metrics
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {daily.map((day, idx) => {
          const { day: dayName, date } = formatDayName(day.date, idx);
          const info = getWeatherCodeInfo(day.weatherCode);
          const isSelected = idx === safeIdx;
          const leftPct = ((day.tempMin - weekMin) / weekSpan) * 100;
          const widthPct = Math.max(10, ((day.tempMax - day.tempMin) / weekSpan) * 100);

          return (
            <button
              key={day.date}
              type="button"
              onClick={() => setSelectedDayIdx(idx)}
              aria-pressed={isSelected}
              className={`text-left p-4 rounded-xl border transition-colors flex flex-col justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
                isSelected
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-900 border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
              }`}
            >
              <div className="flex lg:flex-col items-center lg:items-start justify-between gap-2">
                <div>
                  <p className="font-display text-sm font-semibold leading-tight">{dayName}</p>
                  <p
                    className={`text-xs font-mono tabular-nums mt-0.5 ${
                      isSelected ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {date}
                  </p>
                </div>

                <div className="lg:pt-2">
                  <WeatherIcon code={day.weatherCode} isDay size={26} />
                </div>
              </div>

              <div className="space-y-3 w-full">
                <p
                  className={`text-xs leading-snug line-clamp-2 min-h-[2rem] ${
                    isSelected ? 'text-slate-200' : 'text-slate-600'
                  }`}
                >
                  {info.label}
                </p>

                <div
                  className={`flex items-center gap-1 text-xs font-mono tabular-nums ${
                    isSelected ? 'text-sky-300' : 'text-sky-700'
                  }`}
                >
                  <Droplets size={12} aria-hidden="true" />
                  <span>{day.precipitationProbabilityMax}%</span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                    <span className={isSelected ? 'text-slate-300' : 'text-slate-500'}>
                      {formatTempValue(day.tempMin, unit, 0)}
                      {unitSym}
                    </span>
                    <span className="font-semibold">
                      {formatTempValue(day.tempMax, unit, 0)}
                      {unitSym}
                    </span>
                  </div>
                  <div
                    className={`h-1.5 w-full rounded-full overflow-hidden relative ${
                      isSelected ? 'bg-slate-700' : 'bg-slate-100'
                    }`}
                    aria-hidden="true"
                  >
                    <div
                      className={`h-full rounded-full absolute top-0 ${
                        day.tempMax > 30
                          ? 'bg-amber-500'
                          : isSelected
                            ? 'bg-sky-400'
                            : 'bg-blue-600'
                      }`}
                      style={{
                        left: `${leftPct}%`,
                        width: `${Math.min(100 - leftPct, widthPct)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Day Detail Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <WeatherIcon code={selectedDay.weatherCode} isDay size={24} />
          <div>
            <p className="text-sm font-semibold text-slate-900">
              {selectedDayMeta.day}, {selectedDayMeta.date} — {selectedCondition.label}
            </p>
            <p className="text-xs text-slate-500 font-mono tabular-nums">
              Range {formatTempValue(selectedDay.tempMin, unit, 1)}
              {unitSym} to {formatTempValue(selectedDay.tempMax, unit, 1)}
              {unitSym}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 text-xs font-mono tabular-nums">
          <div className="flex items-center gap-2 text-slate-700">
            <Wind size={14} className="text-slate-400 shrink-0" aria-hidden="true" />
            <span>
              Max Wind: <strong className="font-semibold">{formatWindSpeed(selectedDay.windSpeedMax, unit)} {windUnitSymbol(unit)}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <Droplets size={14} className="text-slate-400 shrink-0" aria-hidden="true" />
            <span>
              Rain: <strong className="font-semibold">{formatPrecipitation(selectedDay.precipitationSum, unit)}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <Sunrise size={14} className="text-slate-400 shrink-0" aria-hidden="true" />
            <span>
              Sunrise: <strong className="font-semibold">{formatClock(selectedDay.sunrise)}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <Sunset size={14} className="text-slate-400 shrink-0" aria-hidden="true" />
            <span>
              Sunset: <strong className="font-semibold">{formatClock(selectedDay.sunset)}</strong>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
