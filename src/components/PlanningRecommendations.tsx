import { CheckCircle2, Droplet, Info, Sun, Umbrella } from 'lucide-react';
import type { PlanningRecommendation, RecommendationKind } from '../types/weather';

interface PlanningRecommendationsProps {
  recommendations: PlanningRecommendation[];
  weekOutlookNote: string;
}

function getRecommendationIcon(id: RecommendationKind) {
  switch (id) {
    case 'umbrella':
      return Umbrella;
    case 'hydration':
      return Droplet;
    case 'outdoor':
      return Sun;
  }
}

export function PlanningRecommendations({
  recommendations,
  weekOutlookNote,
}: PlanningRecommendationsProps) {
  return (
    <section id="planning" aria-labelledby="planning-heading" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
        <h2
          id="planning-heading"
          className="font-display text-xl font-semibold tracking-tight text-slate-900"
        >
          Planning Recommendations
        </h2>
        <p className="text-xs text-slate-500 font-mono tabular-nums">{weekOutlookNote}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {recommendations.map((rec) => {
          const Icon = getRecommendationIcon(rec.id);

          const cardTone =
            rec.priority === 'action'
              ? 'bg-amber-50/60 border-amber-200'
              : rec.priority === 'favorable'
                ? 'bg-emerald-50/50 border-emerald-200'
                : 'bg-white border-slate-200';

          const iconTone =
            rec.priority === 'action'
              ? 'text-amber-700 bg-amber-100/80'
              : rec.priority === 'favorable'
                ? 'text-emerald-700 bg-emerald-100/80'
                : 'text-slate-600 bg-slate-100';

          const statusTone =
            rec.priority === 'action'
              ? 'text-amber-800'
              : rec.priority === 'favorable'
                ? 'text-emerald-800'
                : 'text-slate-500';

          return (
            <article
              key={rec.id}
              className={`border rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors ${cardTone}`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${iconTone}`}>
                    <Icon size={18} aria-hidden="true" />
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold ${statusTone}`}
                  >
                    {rec.priority === 'favorable' ? (
                      <CheckCircle2 size={13} aria-hidden="true" />
                    ) : (
                      <Info size={13} aria-hidden="true" />
                    )}
                    <span>{rec.statusLabel}</span>
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    {rec.title}
                  </h3>
                  <p className="text-sm font-medium text-slate-700 leading-snug">{rec.summary}</p>
                </div>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed pt-3 border-t border-slate-200/70">
                {rec.detail}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
