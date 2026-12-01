import { useMemo, useState } from 'react';
import { Search, Bell, Plus, Menu, RotateCcw, Play } from 'lucide-react';
import Sidebar from './components/Sidebar';
import MediaCard from './components/MediaCard';
import {
  CATEGORIES,
  INITIAL_MEDIA,
  INITIAL_SHELVES,
  STATUS_FILTERS,
} from './data/mockData';

const SHELF_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#06b6d4'];

function computeSeasonEpisode(totalWatched, episodesPerSeason) {
  if (!episodesPerSeason || episodesPerSeason.length === 0) return {};
  let remaining = Math.max(1, totalWatched);
  for (let i = 0; i < episodesPerSeason.length; i++) {
    const cap = episodesPerSeason[i];
    if (remaining <= cap) {
      return { season: i + 1, episode: remaining };
    }
    remaining -= cap;
  }
  const lastIdx = episodesPerSeason.length - 1;
  return { season: lastIdx + 1, episode: episodesPerSeason[lastIdx] };
}

export default function App() {
  const [media, setMedia] = useState(INITIAL_MEDIA);
  const [shelves, setShelves] = useState(INITIAL_SHELVES);
  const [activeView, setActiveView] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [undoToast, setUndoToast] = useState(null);

  const handleCreateShelf = (name) => {
    const color = SHELF_COLORS[shelves.length % SHELF_COLORS.length];
    setShelves((prev) => [...prev, { id: `shelf-${Date.now()}`, name, color }]);
  };

  // 1-click Complete (✓) with Undo snapshot
  const handleComplete = (id) => {
    const target = media.find((m) => m.id === id);
    if (!target || target.status === 'completed') return;

    const snapshot = { ...target, progress: { ...target.progress } };
    setMedia((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextCurrent = item.progress.total ?? item.progress.current;
        const se = computeSeasonEpisode(
          nextCurrent,
          item.progress.episodesPerSeason,
        );
        return {
          ...item,
          status: 'completed',
          progress: { ...item.progress, ...se, current: nextCurrent },
        };
      }),
    );
    setUndoToast({
      message: `Marked "${target.title}" as Completed`,
      snapshot,
    });
  };

  // Change status via (+) popover
  const handleChangeStatus = (id, nextStatus) => {
    setMedia((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: nextStatus } : item,
      ),
    );
  };

  // Drop Forever (hides item from recommendations & lists) with Undo
  const handleDropForever = (id) => {
    const target = media.find((m) => m.id === id);
    if (!target) return;

    const snapshot = { ...target, progress: { ...target.progress } };
    setMedia((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'dropped', hidden: true } : item,
      ),
    );
    setUndoToast({ message: `Hidden "${target.title}" forever`, snapshot });
  };

  const handleUndo = () => {
    if (!undoToast?.snapshot) return;
    const restored = undoToast.snapshot;
    setMedia((prev) =>
      prev.map((item) => (item.id === restored.id ? restored : item)),
    );
    setUndoToast(null);
  };

  // Toggle shelf assignment
  const handleToggleShelf = (mediaId, shelfId) => {
    setMedia((prev) =>
      prev.map((item) => {
        if (item.id !== mediaId) return item;
        const exists = item.shelves.includes(shelfId);
        return {
          ...item,
          shelves: exists
            ? item.shelves.filter((s) => s !== shelfId)
            : [...item.shelves, shelfId],
        };
      }),
    );
  };

  // Quick +1 step (+1 ep., +1 ch., +1 hr., +15 min.)
  const handleIncrementProgress = (id) => {
    setMedia((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const step = item.category === 'movies' ? 15 : 1;
        const rawNext = item.progress.current + step;

        // Unlimited hourly tracking for video games
        if (item.progress.total === null) {
          return {
            ...item,
            status:
              item.status === 'recommended' || item.status === 'planning'
                ? 'in_progress'
                : item.status,
            progress: { ...item.progress, current: rawNext },
          };
        }

        const clamped = Math.min(item.progress.total, rawNext);
        const se = computeSeasonEpisode(
          clamped,
          item.progress.episodesPerSeason,
        );
        const finished = clamped >= item.progress.total;

        return {
          ...item,
          status: finished
            ? 'completed'
            : item.status === 'recommended' || item.status === 'planning'
              ? 'in_progress'
              : item.status,
          progress: { ...item.progress, ...se, current: clamped },
        };
      }),
    );
  };

  const viewTitle = useMemo(() => {
    if (activeView === 'all') return 'All Library';
    if (activeView === 'stats') return 'Quick Stats';
    if (activeView === 'unfinished') return 'Unfinished Hub';
    if (activeView === 'community') return 'Community';
    if (activeView.startsWith('cat:')) {
      const catId = activeView.replace('cat:', '');
      return CATEGORIES.find((c) => c.id === catId)?.label || 'Category';
    }
    if (activeView.startsWith('shelf:')) {
      const shelfId = activeView.replace('shelf:', '');
      return shelves.find((s) => s.id === shelfId)?.name || 'Shelf';
    }
    return 'All Library';
  }, [activeView, shelves]);

  const inProgressItems = useMemo(
    () => media.filter((m) => !m.hidden && m.status === 'in_progress'),
    [media],
  );

  const filteredMedia = useMemo(() => {
    return media.filter((item) => {
      if (item.hidden) return false;
      if (
        searchQuery &&
        !item.title.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      if (activeView === 'unfinished') {
        if (item.status !== 'in_progress' && item.status !== 'on_hold')
          return false;
      } else if (activeView.startsWith('cat:')) {
        if (item.category !== activeView.replace('cat:', '')) return false;
      } else if (activeView.startsWith('shelf:')) {
        if (!item.shelves.includes(activeView.replace('shelf:', '')))
          return false;
      }

      if (statusFilter !== 'all' && item.status !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [media, activeView, statusFilter, searchQuery]);

  return (
    <div className="min-h-screen bg-[#0b0d12] text-slate-100 flex">
      <Sidebar
        activeView={activeView}
        onSelectView={(v) => {
          setActiveView(v);
          setStatusFilter('all');
        }}
        media={media}
        shelves={shelves}
        onCreateShelf={handleCreateShelf}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Search Header */}
        <header className="h-16 px-4 lg:px-8 border-b border-slate-800/80 bg-[#0b0d12]/90 backdrop-blur flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-[#151924] text-slate-300"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search movies, series, anime, books, games..."
                className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#151924] border border-slate-800 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60">
              <Bell className="w-5 h-5" />
            </button>
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-xs font-bold">
              ML
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto space-y-8">
          {/* Header & Status Filter Pills */}
          <div>
            <div className="flex items-center justify-between gap-4">
              <h1 className="text-2xl font-bold text-white">{viewTitle}</h1>
              <button className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white transition-colors">
                <Plus className="w-4 h-4" />
                Add Media
              </button>
            </div>

            <div className="flex items-center gap-2 flex-wrap mt-4">
              {STATUS_FILTERS.map((st) => {
                const active = statusFilter === st.id;
                return (
                  <button
                    key={st.id}
                    onClick={() => setStatusFilter(st.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                      active
                        ? 'bg-indigo-600 text-white'
                        : 'bg-[#151924] text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Continue Progress Strip (shown in All Library when items are in progress) */}
          {activeView === 'all' &&
            statusFilter === 'all' &&
            !searchQuery &&
            inProgressItems.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <Play className="w-4 h-4 text-indigo-400 fill-indigo-400" />
                  <h2 className="text-base font-semibold text-white">
                    Continue Progress
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {inProgressItems.map((item) => {
                    const { current, total, unit, season, episode } =
                      item.progress;
                    const pct = total
                      ? Math.round((current / total) * 100)
                      : null;
                    const label =
                      item.category === 'games'
                        ? `${current} hr. played`
                        : season && episode
                          ? `S${season} E${episode} • ${current}/${total} ${unit}`
                          : `${current}/${total} ${unit}`;
                    const btnText =
                      item.category === 'games'
                        ? '+1 hr.'
                        : item.category === 'books'
                          ? '+1 ch.'
                          : '+1 ep.';

                    return (
                      <div
                        key={item.id}
                        className="p-3 rounded-xl bg-[#131722] border border-slate-800/90 flex items-center gap-3"
                      >
                        <img
                          src={item.poster}
                          alt={item.title}
                          className="w-11 h-16 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold text-white truncate">
                            {item.title}
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5">
                            {label}
                          </div>
                          {pct !== null && (
                            <div className="w-full h-1 rounded-full bg-slate-800 mt-2 overflow-hidden">
                              <div
                                className="h-full bg-indigo-500 rounded-full"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => handleIncrementProgress(item.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white text-xs font-semibold transition-colors shrink-0"
                        >
                          {btnText}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

          {/* Media Poster Grid */}
          <section>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
              {filteredMedia.map((item) => (
                <MediaCard
                  key={item.id}
                  item={item}
                  shelves={shelves}
                  onComplete={handleComplete}
                  onChangeStatus={handleChangeStatus}
                  onDropForever={handleDropForever}
                  onToggleShelf={handleToggleShelf}
                  onIncrementProgress={handleIncrementProgress}
                />
              ))}
            </div>

            {filteredMedia.length === 0 && (
              <div className="py-16 text-center text-slate-500 text-sm border border-dashed border-slate-800 rounded-2xl">
                No items match the current filter.
              </div>
            )}
          </section>
        </main>
      </div>

      {/* Undo Toast Notification */}
      {undoToast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-[#181e2c] border border-slate-700 shadow-2xl text-sm">
          <span className="text-slate-200">{undoToast.message}</span>
          <button
            onClick={handleUndo}
            className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-semibold"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Undo
          </button>
          <button
            onClick={() => setUndoToast(null)}
            className="text-slate-500 hover:text-slate-300 text-xs ml-1"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
