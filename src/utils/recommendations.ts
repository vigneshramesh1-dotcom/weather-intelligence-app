import type { PlanningRecommendation, UnitSystem, WeatherData } from '../types/weather';
import { formatPrecipitation, formatTempValue, getWeatherCodeInfo, tempUnitSymbol, windUnitSymbol, formatWindSpeed } from './weatherCodes';

export interface PlanningIntelligenceResult {
  recommendations: PlanningRecommendation[];
  weekOutlookNote: string;
}

export function buildPlanningRecommendations(
  weather: WeatherData,
  unit: UnitSystem
): PlanningIntelligenceResult {
  const today = weather.daily[0];
  const current = weather.current;
  const currentInfo = getWeatherCodeInfo(current.weather_code);
  const todayInfo = today ? getWeatherCodeInfo(today.weatherCode) : currentInfo;

  // 1. Umbrella Rule: Carry umbrella if rain expected
  const next12HoursMaxProb = weather.hourly
    .slice(0, 12)
    .reduce((max, h) => Math.max(max, h.precipitationProbability), 0);

  const rainProbability = Math.max(today?.precipitationProbabilityMax ?? 0, next12HoursMaxProb);
  const rainSumMm = today?.precipitationSum ?? 0;
  const isRainExpected =
    currentInfo.isRainy ||
    todayInfo.isRainy ||
    current.precipitation > 0 ||
    current.rain > 0 ||
    rainSumMm >= 0.3 ||
    rainProbability >= 35;

  const umbrellaRec: PlanningRecommendation = isRainExpected
    ? {
        id: 'umbrella',
        title: 'Carry an umbrella',
        statusLabel: 'Recommended',
        priority: 'action',
        triggered: true,
        summary: `Rain expected (${rainProbability}% chance · ${formatPrecipitation(rainSumMm, unit)} forecast today).`,
        detail: currentInfo.isRainy
          ? `Active ${currentInfo.label.toLowerCase()} observed right now. Keep waterproof protection handy through the day.`
          : `Showers or measurable precipitation are projected within today's forecast window.`,
      }
    : {
        id: 'umbrella',
        title: 'Umbrella not needed',
        statusLabel: 'Clear',
        priority: 'neutral',
        triggered: false,
        summary: `Low rain risk (${rainProbability}% peak probability · ${formatPrecipitation(rainSumMm, unit)}).`,
        detail: 'No significant rainfall is expected across the immediate 24-hour outlook.',
      };

  // 2. Hydration Rule: Stay hydrated if temperature above 30°C
  const currentC = current.temperature_2m;
  const todayMaxC = today?.tempMax ?? currentC;
  const peakC = Math.max(currentC, todayMaxC);
  const isHot = currentC > 30 || todayMaxC > 30;
  const unitSym = tempUnitSymbol(unit);

  const hydrationRec: PlanningRecommendation = isHot
    ? {
        id: 'hydration',
        title: 'Stay hydrated',
        statusLabel: 'Heat Advisory',
        priority: 'action',
        triggered: true,
        summary: `Temperature exceeds 30°C threshold (currently ${formatTempValue(currentC, unit, 1)}${unitSym} · peak ${formatTempValue(peakC, unit, 1)}${unitSym}).`,
        detail:
          'Drink water consistently, wear breathable fabrics, and avoid strenuous midday exposure.',
      }
    : {
        id: 'hydration',
        title: 'Standard hydration',
        statusLabel: 'Nominal',
        priority: 'neutral',
        triggered: false,
        summary: `Peak temperature ${formatTempValue(peakC, unit, 1)}${unitSym} remains below the 30°C heat threshold.`,
        detail:
          peakC < 10
            ? `Cool conditions (${formatTempValue(peakC, unit, 1)}${unitSym} high) — dress in warm layers.`
            : 'Thermal load is moderate today; maintain normal daily fluid intake.',
      };

  // 3. Outdoor Activity Rule: Good day for outdoor activity if weather is clear
  const windKmh = current.wind_speed_10m;
  const isWeatherClear =
    (currentInfo.isClear || todayInfo.isClear || current.weather_code === 2) &&
    !isRainExpected &&
    windKmh < 38;

  const isSevereHeat = peakC >= 36;
  const isVeryCold = peakC <= 2;

  let outdoorRec: PlanningRecommendation;

  if (isWeatherClear && !isSevereHeat && !isVeryCold) {
    outdoorRec = {
      id: 'outdoor',
      title: 'Good day for outdoor activity',
      statusLabel: 'Favorable',
      priority: 'favorable',
      triggered: true,
      summary: `${currentInfo.label} with ${formatWindSpeed(windKmh, unit)} ${windUnitSymbol(unit)} winds and dry skies.`,
      detail: isHot
        ? 'Skies are clear for outdoor plans, though prioritize morning or evening hours to beat the heat.'
        : 'Visibility and atmospheric stability support running, cycling, or outdoor dining.',
    };
  } else {
    const reasons: string[] = [];
    if (isRainExpected) reasons.push('expected rainfall');
    else if (!currentInfo.isClear && !todayInfo.isClear)
      reasons.push(currentInfo.label.toLowerCase());
    if (windKmh >= 38) reasons.push(`strong winds (${formatWindSpeed(windKmh, unit)} ${windUnitSymbol(unit)})`);
    if (isSevereHeat) reasons.push('extreme heat');
    if (isVeryCold) reasons.push('freezing temperatures');

    outdoorRec = {
      id: 'outdoor',
      title: 'Plan indoor alternatives',
      statusLabel: 'Suboptimal',
      priority: 'neutral',
      triggered: false,
      summary: `Outdoor conditions limited by ${reasons.join(' and ') || 'cloud cover'}.`,
      detail:
        current.weather_code === 3
          ? 'Overcast skies remain dry, so short walks are fine, though clear-sky conditions are absent.'
          : 'Consider indoor venues or shorter sheltered trips until clearer weather arrives.',
    };
  }

  // Multi-day planning summary across the 7-day forecast
  const rainyDaysCount = weather.daily.filter(
    (d) => getWeatherCodeInfo(d.weatherCode).isRainy || d.precipitationProbabilityMax >= 45 || d.precipitationSum >= 1
  ).length;
  const hotDaysCount = weather.daily.filter((d) => d.tempMax > 30).length;
  const clearDaysCount = weather.daily.filter(
    (d) => getWeatherCodeInfo(d.weatherCode).isClear && d.precipitationProbabilityMax < 30
  ).length;

  const summaryParts: string[] = [];
  if (rainyDaysCount > 0) {
    summaryParts.push(`${rainyDaysCount} of 7 days show rain potential`);
  } else {
    summaryParts.push('No significant rain across the 7-day window');
  }
  if (hotDaysCount > 0) {
    summaryParts.push(`${hotDaysCount} day${hotDaysCount > 1 ? 's' : ''} above 30°C`);
  }
  if (clearDaysCount > 0) {
    summaryParts.push(`${clearDaysCount} clear outdoor day${clearDaysCount > 1 ? 's' : ''}`);
  }

  return {
    recommendations: [umbrellaRec, hydrationRec, outdoorRec],
    weekOutlookNote: summaryParts.join(' · '),
  };
}
