import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from 'lucide-react';
import { getWeatherCodeInfo } from '../utils/weatherCodes';

interface WeatherIconProps {
  code: number;
  isDay?: boolean;
  className?: string;
  size?: number;
}

export function WeatherIcon({
  code,
  isDay = true,
  className = '',
  size = 24,
}: WeatherIconProps) {
  const { category } = getWeatherCodeInfo(code);

  switch (category) {
    case 'clear':
      return isDay ? (
        <Sun size={size} className={`text-amber-500 ${className}`} aria-hidden="true" />
      ) : (
        <Moon size={size} className={`text-slate-600 ${className}`} aria-hidden="true" />
      );
    case 'partly-cloudy':
      return (
        <CloudSun size={size} className={`text-amber-500 ${className}`} aria-hidden="true" />
      );
    case 'cloudy':
      return <Cloud size={size} className={`text-slate-500 ${className}`} aria-hidden="true" />;
    case 'fog':
      return <CloudFog size={size} className={`text-slate-400 ${className}`} aria-hidden="true" />;
    case 'drizzle':
      return (
        <CloudDrizzle size={size} className={`text-sky-600 ${className}`} aria-hidden="true" />
      );
    case 'rain':
      return <CloudRain size={size} className={`text-blue-600 ${className}`} aria-hidden="true" />;
    case 'snow':
      return <CloudSnow size={size} className={`text-sky-500 ${className}`} aria-hidden="true" />;
    case 'thunderstorm':
      return (
        <CloudLightning size={size} className={`text-indigo-600 ${className}`} aria-hidden="true" />
      );
  }
}
