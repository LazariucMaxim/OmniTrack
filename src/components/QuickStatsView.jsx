import { CheckCircle2, BookOpen, Gamepad2, Tv, Star } from 'lucide-react';
import {
  CATEGORIES,
  isInPersonalLibrary,
  STATUS_FILTERS,
} from '../data/mockData';

export default function QuickStatsView({ media, onOpenDetail }) {
  const libraryItems = media.filter(isInPersonalLibrary);
  const completedCount = libraryItems.filter(
    (m) => m.status === 'completed',
  ).length;

  const episodesWatched = libraryItems
    .filter((m) => m.category === 'series' || m.category === 'anime')
    .reduce((sum, m) => sum + (m.progress.current || 0), 0);

  const chaptersRead = libraryItems
    .filter((m) => m.category === 'books')
    .reduce((sum, m) => sum + (m.progress.current || 0), 0);

  const gameHours = libraryItems
    .filter((m) => m.category === 'games')
    .reduce((sum, m) => sum + (m.progress.current || 0), 0);

  const topRated = libraryItems
    .filter((m) => m.userRating !== null)
    .sort((a, b) => b.userRating - a.userRating)
    .slice(0, 5);

  const kpis = [
    {
      label: 'Completed Titles',
      value: completedCount,
      icon: CheckCircle2,
      color: 'text-emerald-400',
    },
    {
      label: 'Episodes Watched',
      value: episodesWatched,
      icon: Tv,
      color: 'text-sky-400',
    },
    {
      label: 'Chapters Read',
      value: chaptersRead,
      icon: BookOpen,
      color: 'text-amber-400',
    },
    {
      label: 'Game Hours Logged',
      value: `${gameHours} hr.`,
      icon: Gamepad2,
      color: 'text-rose-400',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Quick Stats</h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Overview of your cross-media consumption and ratings.
        </p>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="p-5 rounded-2xl bg-[#131722] border border-slate-800/90 flex items-center justify-between"
            >
              <div>
                <div className="text-xs text-slate-400">{kpi.label}</div>
                <div className="text-2xl font-bold text-white mt-1">
                  {kpi.value}
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-[#181d2b] flex items-center justify-center">
                <Icon className={`w-5 h-5 ${kpi.color}`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Category & Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-[#131722] border border-slate-800/90 space-y-4">
          <h2 className="text-base font-bold text-white">By Category</h2>
          <div className="space-y-3.5">
            {CATEGORIES.map((cat) => {
              const items = libraryItems.filter((m) => m.category === cat.id);
              const done = items.filter((m) => m.status === 'completed').length;
              const pct = libraryItems.length
                ? Math.round((items.length / libraryItems.length) * 100)
                : 0;
              return (
                <div key={cat.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">
                      {cat.label}
                    </span>
                    <span className="text-slate-400">
                      {items.length} total ({done} completed)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-[#131722] border border-slate-800/90 space-y-4">
          <h2 className="text-base font-bold text-white">By Status</h2>
          <div className="space-y-3.5">
            {STATUS_FILTERS.filter((s) => s.id !== 'all').map((st) => {
              const count = libraryItems.filter(
                (m) => m.status === st.id,
              ).length;
              const pct = libraryItems.length
                ? Math.round((count / libraryItems.length) * 100)
                : 0;
              return (
                <div key={st.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">
                      {st.label}
                    </span>
                    <span className="text-slate-400">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top Rated Favorites */}
      {topRated.length > 0 && (
        <div className="p-6 rounded-2xl bg-[#131722] border border-slate-800/90 space-y-4">
          <h2 className="text-base font-bold text-white">Your Highest Rated</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {topRated.map((item) => (
              <button
                key={item.id}
                onClick={() => onOpenDetail(item.id)}
                className="p-3 rounded-xl bg-[#181d2b] hover:bg-slate-800 border border-slate-800 flex items-center gap-3 text-left transition-colors"
              >
                <img
                  src={item.poster}
                  alt={item.title}
                  className="w-10 h-14 rounded-lg object-cover shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">
                    {item.title}
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs text-amber-400 font-semibold mt-1">
                    <Star className="w-3 h-3 fill-amber-400" />
                    {item.userRating}/10
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
