import { useMemo, useState } from 'react';
import type { HourlyPoint, UnitSystem } from '../types/weather';
import {
  convertTemp,
  formatTempValue,
  getWeatherCodeInfo,
  tempUnitSymbol,
} from '../utils/weatherCodes';

interface HourlyOutlookChartProps {
  hourly: HourlyPoint[];
  unit: UnitSystem;
}

function formatHourLabel(isoTime: string): string {
  const [, timePart] = isoTime.split('T');
  return timePart ? timePart.slice(0, 5) : isoTime;
}

export function HourlyOutlookChart({ hourly, unit }: HourlyOutlookChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const chartData = useMemo(() => {
    if (hourly.length === 0) return null;

    const width = 920;
    const height = 220;
    const padLeft = 44;
    const padRight = 20;
    const padTop = 24;
    const padBottom = 34;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const temps = hourly.map((h) => convertTemp(h.temperature, unit));
    const rawMin = Math.min(...temps);
    const rawMax = Math.max(...temps);
    const padding = Math.max(2, (rawMax - rawMin) * 0.18);
    const minT = Math.floor(rawMin - padding);
    const maxT = Math.ceil(rawMax + padding);
    const spanT = Math.max(1, maxT - minT);

    const points = hourly.map((item, idx) => {
      const x = padLeft + (idx / Math.max(1, hourly.length - 1)) * plotW;
      const tVal = convertTemp(item.temperature, unit);
      const y = padTop + plotH - ((tVal - minT) / spanT) * plotH;
      const rainBarH = (item.precipitationProbability / 100) * (plotH * 0.45);
      return {
        idx,
        x,
        y,
        rainBarH,
        tVal,
        item,
      };
    });

    const linePath = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');

    const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

    const yTicks = [minT, Math.round((minT + maxT) / 2), maxT].map((val) => ({
      val,
      y: padTop + plotH - ((val - minT) / spanT) * plotH,
    }));

    return {
      width,
      height,
      padLeft,
      padRight,
      padTop,
      padBottom,
      plotW,
      plotH,
      points,
      linePath,
      areaPath,
      yTicks,
    };
  }, [hourly, unit]);

  if (!chartData) return null;

  const activePoint =
    hoveredIdx !== null && chartData.points[hoveredIdx]
      ? chartData.points[hoveredIdx]
      : chartData.points[0];
  const unitSym = tempUnitSymbol(unit);
  const activeCondition = getWeatherCodeInfo(activePoint.item.weatherCode);

  return (
    <section
      id="hourly"
      aria-labelledby="hourly-heading"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2
            id="hourly-heading"
            className="font-display text-xl font-semibold tracking-tight text-slate-900"
          >
            24-Hour Temperature &amp; Rain Outlook
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Hover or tap any hour to inspect exact temperature and precipitation probability
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono tabular-nums text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2">
          <span className="font-semibold text-slate-900">
            {formatHourLabel(activePoint.item.time)}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="font-semibold text-blue-700">
            {formatTempValue(activePoint.item.temperature, unit, 1)}
            {unitSym}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>Rain {activePoint.item.precipitationProbability}%</span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="font-sans text-slate-600">{activeCondition.label}</span>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${chartData.width} ${chartData.height}`}
          className="w-full min-w-[600px] h-auto select-none cursor-crosshair"
          role="img"
          aria-label="24-hour temperature and precipitation probability chart"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <defs>
            <linearGradient id="tempAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563EB" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal reference gridlines */}
          {chartData.yTicks.map((tick) => (
            <g key={tick.val}>
              <line
                x1={chartData.padLeft}
                y1={tick.y}
                x2={chartData.width - chartData.padRight}
                y2={tick.y}
                stroke="#E2E8F0"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
              <text
                x={chartData.padLeft - 8}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[11px] font-mono tabular-nums"
              >
                {tick.val}
                {unitSym}
              </text>
            </g>
          ))}

          {/* Precipitation probability bars */}
          {chartData.points.map((p) =>
            p.rainBarH > 0 ? (
              <rect
                key={`rain-${p.idx}`}
                x={p.x - 6}
                y={chartData.padTop + chartData.plotH - p.rainBarH}
                width={12}
                height={p.rainBarH}
                rx={2}
                fill="#0EA5E9"
                fillOpacity={hoveredIdx === p.idx ? 0.45 : 0.22}
              />
            ) : null
          )}

          {/* Temperature curve area and line */}
          <path d={chartData.areaPath} fill="url(#tempAreaGrad)" />
          <path
            d={chartData.linePath}
            fill="none"
            stroke="#2563EB"
            strokeWidth="2.25"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Vertical crosshair for active hour */}
          <line
            x1={activePoint.x}
            y1={chartData.padTop}
            x2={activePoint.x}
            y2={chartData.padTop + chartData.plotH}
            stroke="#94A3B8"
            strokeWidth="1"
            strokeDasharray="2 2"
          />
          <circle
            cx={activePoint.x}
            cy={activePoint.y}
            r="4.5"
            fill="#2563EB"
            stroke="#FFFFFF"
            strokeWidth="2"
          />

          {/* X-axis labels every 3 hours */}
          {chartData.points.map((p) => {
            if (p.idx % 3 !== 0 && p.idx !== chartData.points.length - 1) return null;
            return (
              <text
                key={`lbl-${p.idx}`}
                x={p.x}
                y={chartData.height - 8}
                textAnchor="middle"
                className={`text-[11px] font-mono tabular-nums ${
                  hoveredIdx === p.idx ? 'fill-slate-900 font-semibold' : 'fill-slate-400'
                }`}
              >
                {formatHourLabel(p.item.time)}
              </text>
            );
          })}

          {/* Invisible hover columns for smooth scrubbing */}
          {chartData.points.map((p) => {
            const colWidth = chartData.plotW / chartData.points.length;
            return (
              <rect
                key={`hit-${p.idx}`}
                x={p.x - colWidth / 2}
                y={chartData.padTop}
                width={colWidth}
                height={chartData.plotH + chartData.padBottom}
                fill="transparent"
                onMouseEnter={() => setHoveredIdx(p.idx)}
                onClick={() => setHoveredIdx(p.idx)}
              />
            );
          })}
        </svg>
      </div>

      <div className="flex items-center gap-6 text-xs text-slate-500 pt-1">
        <span className="inline-flex items-center gap-2">
          <span className="w-3.5 h-0.5 bg-blue-600 inline-block" aria-hidden="true" />
          <span>Temperature ({unitSym})</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-sky-500/35 rounded-xs inline-block" aria-hidden="true" />
          <span>Precipitation probability (%)</span>
        </span>
      </div>
    </section>
  );
}
