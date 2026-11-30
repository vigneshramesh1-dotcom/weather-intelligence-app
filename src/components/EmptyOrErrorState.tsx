import { AlertCircle, RotateCcw, SearchX } from 'lucide-react';
import type { WeatherSearchError } from '../types/weather';

interface EmptyOrErrorStateProps {
  error: WeatherSearchError;
  suggestedCities: string[];
  onSelectCity: (city: string) => void;
  onRetry?: () => void;
}

export function EmptyOrErrorState({
  error,
  suggestedCities,
  onSelectCity,
  onRetry,
}: EmptyOrErrorStateProps) {
  const isNotFound = error.kind === 'not_found';
  const Icon = isNotFound ? SearchX : AlertCircle;

  return (
    <div
      role="alert"
      className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10 text-center max-w-2xl mx-auto space-y-5"
    >
      <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto text-slate-600">
        <Icon size={24} aria-hidden="true" />
      </div>

      <div className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          {isNotFound
            ? `No matching location found${error.query ? ` for “${error.query}”` : ''}`
            : error.kind === 'empty'
              ? 'Enter a city name to look up weather'
              : 'Unable to retrieve weather forecast'}
        </h2>
        <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
          {error.message}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
        {onRetry && error.kind === 'network' && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>Retry request</span>
          </button>
        )}

        {suggestedCities.map((city) => (
          <button
            key={city}
            type="button"
            onClick={() => onSelectCity(city)}
            className="px-3.5 py-2 min-h-[40px] bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Try {city}
          </button>
        ))}
      </div>
    </div>
  );
}
