export function WeatherSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading weather forecast" className="space-y-8 animate-pulse">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-2.5">
            <div className="h-3.5 w-64 bg-slate-200 rounded" />
            <div className="h-9 w-72 bg-slate-200 rounded" />
          </div>
          <div className="flex items-center gap-6 pt-2">
            <div className="h-16 w-36 bg-slate-200 rounded" />
            <div className="space-y-2">
              <div className="h-5 w-32 bg-slate-200 rounded" />
              <div className="h-4 w-44 bg-slate-100 rounded" />
            </div>
          </div>
        </div>
        <div className="lg:col-span-5 grid grid-cols-2 gap-px bg-slate-200 border border-slate-200 rounded-lg overflow-hidden">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="bg-slate-50 p-4 space-y-2">
              <div className="h-3 w-20 bg-slate-200 rounded" />
              <div className="h-7 w-24 bg-slate-200 rounded" />
              <div className="h-3 w-16 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 h-40">
            <div className="h-9 w-9 bg-slate-200 rounded-lg" />
            <div className="h-4 w-40 bg-slate-200 rounded" />
            <div className="h-3 w-full bg-slate-100 rounded" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="bg-white border border-slate-200 rounded-xl p-4 h-48 space-y-4">
            <div className="h-4 w-16 bg-slate-200 rounded" />
            <div className="h-7 w-7 bg-slate-200 rounded-full" />
            <div className="h-3 w-20 bg-slate-100 rounded" />
            <div className="h-2 w-full bg-slate-200 rounded-full mt-auto" />
          </div>
        ))}
      </div>
    </div>
  );
}
