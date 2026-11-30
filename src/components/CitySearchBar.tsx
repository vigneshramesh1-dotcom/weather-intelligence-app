import { useEffect, useRef, useState } from 'react';
import { MapPin, Search, X } from 'lucide-react';
import type { GeocodingLocation, UnitSystem } from '../types/weather';
import { formatCoordinates } from '../utils/weatherCodes';

interface CitySearchBarProps {
  query: string;
  onQueryChange: (value: string) => void;
  onSearchSubmit: (cityName: string) => void;
  candidates: GeocodingLocation[];
  showCandidates: boolean;
  onSelectCandidate: (location: GeocodingLocation) => void;
  onDismissCandidates: () => void;
  unit: UnitSystem;
  onUnitChange: (unit: UnitSystem) => void;
  isSearching: boolean;
  quickCities: string[];
  activeCityName?: string;
}

export function CitySearchBar({
  query,
  onQueryChange,
  onSearchSubmit,
  candidates,
  showCandidates,
  onSelectCandidate,
  onDismissCandidates,
  unit,
  onUnitChange,
  isSearching,
  quickCities,
  activeCityName,
}: CitySearchBarProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [highlightedIdx, setHighlightedIdx] = useState(-1);

  useEffect(() => {
    setHighlightedIdx(-1);
  }, [candidates, showCandidates]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        onDismissCandidates();
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [onDismissCandidates]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSearchSubmit(query);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!showCandidates || candidates.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev + 1) % candidates.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev <= 0 ? candidates.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && highlightedIdx >= 0) {
      e.preventDefault();
      onSelectCandidate(candidates[highlightedIdx]);
    } else if (e.key === 'Escape') {
      onDismissCandidates();
    }
  }

  return (
    <section aria-label="City lookup and measurement units" className="space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div ref={containerRef} className="relative flex-1 max-w-2xl">
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Enter a city name (e.g., Tokyo, London, Cairo)..."
                aria-label="City name"
                aria-expanded={showCandidates && candidates.length > 0}
                aria-autocomplete="list"
                className="w-full h-11 pl-10 pr-10 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition-colors"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onQueryChange('');
                    onDismissCandidates();
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search input"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <X size={15} aria-hidden="true" />
                </button>
              )}
            </div>
            <button
              type="submit"
              disabled={isSearching}
              className="h-11 px-5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              {isSearching ? 'Searching...' : 'Search'}
            </button>
          </form>

          {showCandidates && candidates.length > 0 && (
            <div
              role="listbox"
              aria-label="Matching locations"
              className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-lg shadow-lg z-40 divide-y divide-slate-100 overflow-hidden"
            >
              {candidates.map((loc, idx) => {
                const subtext = [loc.admin1, loc.country].filter(Boolean).join(', ');
                const isActive = idx === highlightedIdx;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onClick={() => onSelectCandidate(loc)}
                    className={`w-full text-left px-4 py-3 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                      isActive ? 'bg-blue-50 text-blue-900' : 'hover:bg-slate-50 text-slate-900'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <MapPin size={15} className="text-slate-400 shrink-0" aria-hidden="true" />
                      <span className="text-sm font-medium truncate">{loc.name}</span>
                      {subtext && (
                        <span className="text-xs text-slate-500 truncate">{subtext}</span>
                      )}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0">
                      {formatCoordinates(loc.latitude, loc.longitude)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
          <div
            role="group"
            aria-label="Measurement units"
            className="inline-flex items-center p-1 bg-slate-100 border border-slate-200 rounded-lg"
          >
            <button
              type="button"
              onClick={() => onUnitChange('metric')}
              className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                unit === 'metric'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Metric (°C, km/h)
            </button>
            <button
              type="button"
              onClick={() => onUnitChange('imperial')}
              className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                unit === 'imperial'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Imperial (°F, mph)
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-2 gap-y-2 text-xs text-slate-500">
        <span className="font-medium text-slate-600 mr-1">Quick locations:</span>
        {quickCities.map((city) => {
          const isCurrent = activeCityName?.toLowerCase() === city.toLowerCase();
          return (
            <button
              key={city}
              type="button"
              onClick={() => onSearchSubmit(city)}
              className={`px-2.5 py-1.5 min-h-[32px] rounded-md border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                isCurrent
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-100'
              }`}
            >
              {city}
            </button>
          );
        })}
      </div>
    </section>
  );
}
