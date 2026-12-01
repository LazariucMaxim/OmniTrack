import { useEffect, useRef, useState } from 'react';
import { Check, Plus, Star, Ban, FolderPlus } from 'lucide-react';
import { generatePosterUrl } from '../utils/posterGenerator';

const QUICK_STATUS_OPTIONS = [
  { id: 'planning', label: 'Planning' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'on_hold', label: 'On Hold (Paused)' },
  { id: 'dropped', label: 'Dropped' },
];

export default function MediaCard({
  item,
  shelves,
  onComplete,
  onChangeStatus,
  onDropForever,
  onToggleShelf,
  onIncrementProgress,
  onOpenDetail,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const isCompleted = item.status === 'completed';
  const { current, total, unit, season, episode } = item.progress;
  const percent = total
    ? Math.min(100, Math.round((current / total) * 100))
    : null;

  const progressText = (() => {
    if (item.category === 'games') {
      return `${current} hr. played`;
    }
    if (
      (item.category === 'series' || item.category === 'anime') &&
      season &&
      episode
    ) {
      return `S${season} E${episode} • ${current}/${total} ${unit}`;
    }
    return `${current}/${total} ${unit}`;
  })();

  const incrementLabel = (() => {
    if (item.category === 'series' || item.category === 'anime')
      return '+1 ep.';
    if (item.category === 'books') return '+1 ch.';
    if (item.category === 'games') return '+1 hr.';
    return '+15 min.';
  })();

  return (
    <div className="group flex flex-col">
      {/* Poster Container */}
      <div className="relative aspect-[2/3] rounded-xl overflow-visible bg-[#151924] border border-slate-800/80 shadow-lg">
        <div
          onClick={() => onOpenDetail?.(item)}
          className="w-full h-full rounded-xl overflow-hidden cursor-pointer relative"
        >
          <img
            src={item.poster}
            alt={item.title}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = generatePosterUrl(
                item.title,
                item.category,
              );
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20 pointer-events-none" />
        </div>

        {/* Top Rating Badge */}
        <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-sm border border-white/10 flex items-center gap-1 text-xs font-semibold text-amber-400 pointer-events-none">
          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
          {item.score.toFixed(1)}
        </div>

        {/* Status Pill (top-left if not recommended) */}
        {item.status !== 'recommended' && (
          <div
            className={`absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide backdrop-blur-sm pointer-events-none ${
              isCompleted
                ? 'bg-emerald-500/85 text-white'
                : item.status === 'on_hold'
                  ? 'bg-amber-500/85 text-slate-950'
                  : item.status === 'dropped'
                    ? 'bg-rose-500/85 text-white'
                    : 'bg-indigo-600/85 text-white'
            }`}
          >
            {item.status.replace('_', ' ')}
          </div>
        )}

        {/* 1-Click Action Buttons (+ and ✓) at Bottom-Right */}
        <div
          ref={menuRef}
          className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 z-10"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((prev) => !prev);
            }}
            title="Change status or add to shelf"
            className="w-8 h-8 rounded-lg bg-slate-900/90 hover:bg-indigo-600 text-slate-200 hover:text-white border border-white/15 backdrop-blur-sm flex items-center justify-center transition-colors shadow-md"
          >
            <Plus className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onComplete(item.id);
            }}
            title={isCompleted ? 'Completed' : 'Mark as Completed'}
            className={`w-8 h-8 rounded-lg border backdrop-blur-sm flex items-center justify-center transition-colors shadow-md ${
              isCompleted
                ? 'bg-emerald-500 border-emerald-400 text-white'
                : 'bg-slate-900/90 hover:bg-emerald-600 text-slate-200 hover:text-white border-white/15'
            }`}
          >
            <Check className="w-4 h-4" />
          </button>

          {/* Quick Status & Shelves Popover */}
          {menuOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-10 right-0 w-52 rounded-xl bg-[#161b28] border border-slate-700/90 shadow-2xl p-1.5 z-30 text-xs"
            >
              <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Set Status
              </div>
              {QUICK_STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => {
                    onChangeStatus(item.id, opt.id);
                    setMenuOpen(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between transition-colors ${
                    item.status === opt.id
                      ? 'bg-indigo-600/25 text-indigo-300 font-semibold'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>{opt.label}</span>
                  {item.status === opt.id && <Check className="w-3.5 h-3.5" />}
                </button>
              ))}

              <button
                onClick={() => {
                  onDropForever(item.id);
                  setMenuOpen(false);
                }}
                className="w-full text-left px-2.5 py-1.5 mt-0.5 rounded-lg text-rose-400 hover:bg-rose-500/15 flex items-center gap-2 transition-colors"
              >
                <Ban className="w-3.5 h-3.5" />
                <span>Drop Forever (Hide)</span>
              </button>

              <div className="my-1 border-t border-slate-800" />
              <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <FolderPlus className="w-3 h-3" />
                My Shelves
              </div>
              {shelves.map((shelf) => {
                const inShelf = item.shelves.includes(shelf.id);
                return (
                  <button
                    key={shelf.id}
                    onClick={() => onToggleShelf(item.id, shelf.id)}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-slate-300 hover:bg-slate-800 flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: shelf.color }}
                      />
                      <span className="truncate">{shelf.name}</span>
                    </span>
                    {inShelf && (
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Title & Progress Footer */}
      <div className="mt-2.5 space-y-1.5">
        <button
          type="button"
          onClick={() => onOpenDetail?.(item)}
          className="text-left font-semibold text-sm text-slate-100 hover:text-indigo-400 transition-colors line-clamp-1"
        >
          {item.title}
        </button>

        {/* Progress Bar (hidden for unlimited games) */}
        {percent !== null && (
          <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isCompleted ? 'bg-emerald-500' : 'bg-indigo-500'
              }`}
              style={{ width: `${percent}%` }}
            />
          </div>
        )}

        {/* Progress Counter & Quick +1 Step Button */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="text-[11px] text-slate-400 truncate">
            {progressText}
          </span>

          {!isCompleted && (
            <button
              type="button"
              onClick={() => onIncrementProgress(item.id)}
              className="px-2 py-0.5 rounded bg-[#181d2b] hover:bg-indigo-600 text-[11px] font-medium text-indigo-300 hover:text-white border border-slate-700/80 transition-colors shrink-0"
            >
              {incrementLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
