import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CitySearchBar } from './components/CitySearchBar';
import { CurrentWeatherPanel } from './components/CurrentWeatherPanel';
import { EmptyOrErrorState } from './components/EmptyOrErrorState';
import { ForecastSevenDay } from './components/ForecastSevenDay';
import { Header } from './components/Header';
import { HourlyOutlookChart } from './components/HourlyOutlookChart';
import { PlanningRecommendations } from './components/PlanningRecommendations';
import { WeatherSkeleton } from './components/WeatherSkeleton';
import { fetchWeatherForecast, searchCities } from './services/openMeteo';
import type {
  GeocodingLocation,
  UnitSystem,
  WeatherData,
  WeatherSearchError,
} from './types/weather';
import { buildPlanningRecommendations } from './utils/recommendations';

const QUICK_CITIES = ['San Francisco', 'Tokyo', 'London', 'Cairo', 'Mumbai', 'Sydney'];
const DEFAULT_CITY = 'San Francisco';

export default function App() {
  const [query, setQuery] = useState(DEFAULT_CITY);
  const [unit, setUnit] = useState<UnitSystem>('metric');
  const [candidates, setCandidates] = useState<GeocodingLocation[]>([]);
  const [showCandidates, setShowCandidates] = useState(false);

  const [activeLocation, setActiveLocation] = useState<GeocodingLocation | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<WeatherSearchError | null>(null);

  const activeRequestRef = useRef<AbortController | null>(null);
  const autocompleteRequestRef = useRef<AbortController | null>(null);
  const suppressAutocompleteRef = useRef(false);

  const loadForecastForLocation = useCallback(async (loc: GeocodingLocation) => {
    activeRequestRef.current?.abort();
    const controller = new AbortController();
    activeRequestRef.current = controller;

    setIsLoading(true);
    setError(null);
    setShowCandidates(false);
    suppressAutocompleteRef.current = true;
    setQuery(loc.name);

    try {
      const data = await fetchWeatherForecast(loc.latitude, loc.longitude, controller.signal);
      if (controller.signal.aborted) return;
      setActiveLocation(loc);
      setWeather(data);
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      setError({
        kind: 'network',
        message:
          'We could not reach the Open-Meteo Forecast API. Please check your connection and try again.',
      });
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
        setIsSearching(false);
      }
    }
  }, []);

  const searchAndLoadCity = useCallback(
    async (cityName: string) => {
      const trimmed = cityName.trim();
      setShowCandidates(false);

      if (!trimmed) {
        setError({
          kind: 'empty',
          message: 'Type a city name such as London, Tokyo, or San Francisco to load live conditions.',
        });
        setWeather(null);
        return;
      }

      activeRequestRef.current?.abort();
      const controller = new AbortController();
      activeRequestRef.current = controller;

      setIsSearching(true);
      setIsLoading(true);
      setError(null);

      try {
        const matches = await searchCities(trimmed, controller.signal);
        if (controller.signal.aborted) return;

        if (matches.length === 0) {
          setWeather(null);
          setActiveLocation(null);
          setError({
            kind: 'not_found',
            query: trimmed,
            message:
              'Check the spelling or include only the city name without extra punctuation, or choose one of the suggested locations below.',
          });
          setIsLoading(false);
          setIsSearching(false);
          return;
        }

        const primaryMatch = matches[0];
        suppressAutocompleteRef.current = true;
        setQuery(primaryMatch.name);
        setCandidates(matches);

        const forecast = await fetchWeatherForecast(
          primaryMatch.latitude,
          primaryMatch.longitude,
          controller.signal
        );
        if (controller.signal.aborted) return;

        setActiveLocation(primaryMatch);
        setWeather(forecast);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setError({
          kind: 'network',
          message:
            'Unable to complete the Open-Meteo lookup right now. Please try again in a moment.',
        });
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
          setIsSearching(false);
        }
      }
    },
    []
  );

  // Initial load on mount
  useEffect(() => {
    void searchAndLoadCity(DEFAULT_CITY);
    return () => {
      activeRequestRef.current?.abort();
      autocompleteRequestRef.current?.abort();
    };
  }, [searchAndLoadCity]);

  // Debounced geocoding suggestions while typing
  useEffect(() => {
    if (suppressAutocompleteRef.current) {
      suppressAutocompleteRef.current = false;
      return;
    }

    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setCandidates([]);
      setShowCandidates(false);
      return;
    }

    const timer = window.setTimeout(async () => {
      autocompleteRequestRef.current?.abort();
      const controller = new AbortController();
      autocompleteRequestRef.current = controller;

      try {
        const matches = await searchCities(trimmed, controller.signal);
        if (controller.signal.aborted) return;
        setCandidates(matches);
        setShowCandidates(matches.length > 0);
      } catch {
        // Ignore transient autocomplete cancellation or errors; explicit submit handles error UI
      }
    }, 280);

    return () => {
      window.clearTimeout(timer);
    };
  }, [query]);

  const handleQueryChange = useCallback((value: string) => {
    suppressAutocompleteRef.current = false;
    setQuery(value);
  }, []);

  const handleDismissCandidates = useCallback(() => {
    setShowCandidates(false);
  }, []);

  const handleRefresh = useCallback(() => {
    if (activeLocation) {
      void loadForecastForLocation(activeLocation);
    } else if (query.trim()) {
      void searchAndLoadCity(query);
    }
  }, [activeLocation, loadForecastForLocation, query, searchAndLoadCity]);

  const planning = useMemo(() => {
    if (!weather) return null;
    return buildPlanningRecommendations(weather, unit);
  }, [weather, unit]);

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        onRefresh={handleRefresh}
        isLoading={isLoading}
        canRefresh={Boolean(activeLocation || query.trim())}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <CitySearchBar
          query={query}
          onQueryChange={handleQueryChange}
          onSearchSubmit={(city) => {
            setQuery(city);
            void searchAndLoadCity(city);
          }}
          candidates={candidates}
          showCandidates={showCandidates}
          onSelectCandidate={(loc) => {
            void loadForecastForLocation(loc);
          }}
          onDismissCandidates={handleDismissCandidates}
          unit={unit}
          onUnitChange={setUnit}
          isSearching={isSearching}
          quickCities={QUICK_CITIES}
          activeCityName={activeLocation?.name}
        />

        {isLoading && <WeatherSkeleton />}

        {!isLoading && error && (
          <EmptyOrErrorState
            error={error}
            suggestedCities={['Tokyo', 'London', 'Cairo', 'Sydney']}
            onSelectCity={(city) => {
              setQuery(city);
              void searchAndLoadCity(city);
            }}
            onRetry={handleRefresh}
          />
        )}

        {!isLoading && !error && weather && activeLocation && planning && (
          <div className="space-y-8">
            <CurrentWeatherPanel location={activeLocation} weather={weather} unit={unit} />

            <PlanningRecommendations
              recommendations={planning.recommendations}
              weekOutlookNote={planning.weekOutlookNote}
            />

            <HourlyOutlookChart hourly={weather.hourly} unit={unit} />

            <ForecastSevenDay daily={weather.daily} unit={unit} />
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>Meridian Weather</span>
          <span>Geocoding &amp; 7-day meteorological data via Open-Meteo</span>
        </div>
      </footer>
    </div>
  );
}
