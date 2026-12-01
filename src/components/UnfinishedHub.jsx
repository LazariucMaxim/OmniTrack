import { useState } from 'react';
import { PauseCircle, Play, Ban, Zap, Check } from 'lucide-react';
import { CATEGORIES } from '../data/mockData';

export default function UnfinishedHub({
  media,
  onChangeStatus,
  onComplete,
  onIncrementProgress,
  onUpdatePauseReason,
  onOpenDetail,
}) {
  const [categoryFilter, setCategoryFilter] = useState('all');

  const visible = media.filter(
    (m) =>
      !m.hidden && (categoryFilter === 'all' || m.category === categoryFilter),
  );

  const onHoldItems = visible.filter((m) => m.status === 'on_hold');
  const inProgressItems = visible
    .filter((m) => m.status === 'in_progress')
    .sort((a, b) => {
      const pctA = a.progress.total ? a.progress.current / a.progress.total : 0;
      const pctB = b.progress.total ? b.progress.current / b.progress.total : 0;
      return pctB - pctA;
    });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Unfinished Hub</h1>
        <p className="text-sm text-slate-400 mt-1">
          Resume paused titles, clear quick wins, or drop what no longer clicks.
        </p>

        {/* Category Pills */}
        <div className="flex items-center gap-2 flex-wrap mt-4">
          <button
            onClick={() => setCategoryFilter('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
              categoryFilter === 'all'
                ? 'bg-indigo-600 text-white'
                : 'bg-[#151924] text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            All
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                categoryFilter === cat.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-[#151924] text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Section 1: Stalled / On Hold */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <PauseCircle className="w-4 h-4 text-amber-400" />
          <h2 className="text-base font-semibold text-white">
            Stalled / On Hold ({onHoldItems.length})
          </h2>
        </div>

        {onHoldItems.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {onHoldItems.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-[#131722] border border-slate-800/90 flex gap-4"
              >
                <img
                  src={item.poster}
                  alt={item.title}
                  onClick={() => onOpenDetail(item.id)}
                  className="w-20 h-28 rounded-xl object-cover shrink-0 cursor-pointer hover:opacity-90"
                />

                <div className="flex-1 min-w-0 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        onClick={() => onOpenDetail(item.id)}
                        className="font-bold text-white hover:text-indigo-400 truncate text-left"
                      >
                        {item.title}
                      </button>
                      <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[11px] font-semibold capitalize shrink-0">
                        {item.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Progress:{' '}
                      {item.progress.total === null
                        ? `${item.progress.current} hr. played`
                        : `${item.progress.current}/${item.progress.total} ${item.progress.unit}`}
                    </p>
                  </div>

                  {/* Editable Pause Note */}
                  <input
                    type="text"
                    value={item.pauseReason || ''}
                    onChange={(e) =>
                      onUpdatePauseReason(item.id, e.target.value)
                    }
                    placeholder="Add a note on why you paused this..."
                    className="w-full px-3 py-1.5 rounded-lg bg-[#181d2b] border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => onChangeStatus(item.id, 'in_progress')}
                      className="py-1.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      Resume
                    </button>
                    <button
                      onClick={() => onChangeStatus(item.id, 'dropped')}
                      className="py-1.5 px-3 rounded-lg bg-[#181d2b] hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 border border-slate-700/80 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      Drop
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center rounded-2xl border border-dashed border-slate-800 text-sm text-slate-500">
            No paused items in this category.
          </div>
        )}
      </section>

      {/* Section 2: Active & Quick Wins */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-emerald-400" />
          <h2 className="text-base font-semibold text-white">
            In Progress &amp; Quick Wins ({inProgressItems.length})
          </h2>
        </div>

        {inProgressItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {inProgressItems.map((item) => {
              const { current, total, unit, season, episode } = item.progress;
              const pct = total ? Math.round((current / total) * 100) : null;
              const isQuickWin = pct !== null && pct >= 65;

              const progressLabel =
                item.category === 'games'
                  ? `${current} hr. played`
                  : season && episode
                    ? `S${season} E${episode} • ${current}/${total} ${unit}`
                    : `${current}/${total} ${unit}`;

              const stepText =
                item.category === 'games'
                  ? '+1 hr.'
                  : item.category === 'books'
                    ? '+1 ch.'
                    : item.category === 'movies'
                      ? '+15 min.'
                      : '+1 ep.';

              return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-[#131722] border border-slate-800/90 flex items-center gap-3.5"
                >
                  <img
                    src={item.poster}
                    alt={item.title}
                    onClick={() => onOpenDetail(item.id)}
                    className="w-14 h-20 rounded-xl object-cover shrink-0 cursor-pointer"
                  />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onOpenDetail(item.id)}
                        className="text-sm font-bold text-white hover:text-indigo-400 truncate text-left"
                      >
                        {item.title}
                      </button>
                      {isQuickWin && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-semibold shrink-0">
                          {pct}%
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-slate-400">
                      {progressLabel}
                    </div>

                    {pct !== null && (
                      <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    )}

                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        onClick={() => onIncrementProgress(item.id)}
                        className="px-2.5 py-1 rounded-md bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white text-xs font-semibold transition-colors"
                      >
                        {stepText}
                      </button>
                      <button
                        onClick={() => onComplete(item.id)}
                        title="Mark Completed"
                        className="p-1 rounded-md bg-slate-800 hover:bg-emerald-600 text-slate-300 hover:text-white transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 text-center rounded-2xl border border-dashed border-slate-800 text-sm text-slate-500">
            Nothing actively in progress right now.
          </div>
        )}
      </section>
    </div>
  );
}
