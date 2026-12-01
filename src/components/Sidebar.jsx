import { useState } from 'react';
import {
  LayoutGrid,
  BarChart3,
  Clock,
  Users,
  Film,
  Tv,
  Sparkles,
  BookOpen,
  Gamepad2,
  Plus,
  X,
  RotateCcw,
  LogIn,
  Pencil,
  Trash2,
  Check,
} from 'lucide-react';
import brandBanner from '../assets/omnitrack-banner.jpg';
import { CATEGORIES, isInPersonalLibrary } from '../data/mockData';

const CATEGORY_ICONS = {
  movies: Film,
  series: Tv,
  anime: Sparkles,
  books: BookOpen,
  games: Gamepad2,
};

export default function Sidebar({
  activeView,
  onSelectView,
  media,
  shelves,
  currentUser,
  onOpenAuth,
  onCreateShelf,
  onRenameShelf,
  onDeleteShelf,
  onResetDemo,
  mobileOpen,
  onCloseMobile,
}) {
  const [isAddingShelf, setIsAddingShelf] = useState(false);
  const [newShelfName, setNewShelfName] = useState('');
  const [editingShelfId, setEditingShelfId] = useState(null);
  const [editShelfDraft, setEditShelfDraft] = useState('');

  const nonHiddenMedia = media.filter((m) => !m.hidden);
  const libraryMedia = currentUser
    ? media.filter(isInPersonalLibrary)
    : nonHiddenMedia;
  const unfinishedCount = libraryMedia.filter(
    (m) => m.status === 'in_progress' || m.status === 'on_hold',
  ).length;

  const handleShelfSubmit = (e) => {
    e.preventDefault();
    const trimmed = newShelfName.trim();
    if (!trimmed) return;
    onCreateShelf(trimmed);
    setNewShelfName('');
    setIsAddingShelf(false);
  };

  const startEditingShelf = (e, shelf) => {
    e.stopPropagation();
    setEditingShelfId(shelf.id);
    setEditShelfDraft(shelf.name);
  };

  const handleRenameSubmit = (e, shelfId) => {
    e.preventDefault();
    const trimmed = editShelfDraft.trim();
    if (trimmed) {
      onRenameShelf?.(shelfId, trimmed);
    }
    setEditingShelfId(null);
  };

  const navItemClass = (id) =>
    `w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      activeView === id
        ? 'bg-indigo-600 text-white'
        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
    }`;

  const handleSelect = (id) => {
    onSelectView(id);
    onCloseMobile?.();
  };

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/60 z-30 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#10131c] border-r border-slate-800/80 flex flex-col transition-transform duration-200 lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)] lg:my-4 lg:ml-4 lg:shrink-0 lg:rounded-2xl lg:border lg:border-slate-800/90 lg:shadow-2xl lg:shadow-black/40 lg:overflow-hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Logo */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/80">
          <button
            type="button"
            onClick={() => handleSelect('all')}
            className="flex items-center justify-center w-full overflow-hidden py-1"
          >
            <div className="relative h-14 w-full flex items-center justify-center overflow-hidden rounded-xl bg-[#10131c]">
              <img
                src={brandBanner}
                alt="OmniTrack"
                className="h-full w-auto max-w-full object-contain select-none block"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 shadow-[inset_0_0_8px_4px_#10131c]"
              />
            </div>
          </button>
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 text-slate-400 hover:text-white shrink-0 ml-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {/* Primary Navigation */}
          <nav className="space-y-1">
            <button
              onClick={() => handleSelect('all')}
              className={navItemClass('all')}
            >
              <span className="flex items-center gap-3">
                <LayoutGrid className="w-4 h-4" />
                {currentUser ? 'My Library' : 'Explore Catalog'}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                {libraryMedia.length}
              </span>
            </button>

            <button
              onClick={() => handleSelect('stats')}
              className={navItemClass('stats')}
            >
              <span className="flex items-center gap-3">
                <BarChart3 className="w-4 h-4" />
                Quick Stats
              </span>
            </button>

            <button
              onClick={() => handleSelect('unfinished')}
              className={navItemClass('unfinished')}
            >
              <span className="flex items-center gap-3">
                <Clock className="w-4 h-4" />
                Unfinished Hub
              </span>
              {unfinishedCount > 0 && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold">
                  {unfinishedCount}
                </span>
              )}
            </button>

            <button
              onClick={() => handleSelect('community')}
              className={navItemClass('community')}
            >
              <span className="flex items-center gap-3">
                <Users className="w-4 h-4" />
                Community
              </span>
            </button>
          </nav>

          {/* Categories */}
          <div>
            <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Categories
            </div>
            <div className="space-y-1">
              {CATEGORIES.map((cat) => {
                const Icon = CATEGORY_ICONS[cat.id];
                const count = libraryMedia.filter(
                  (m) => m.category === cat.id,
                ).length;
                const viewId = `cat:${cat.id}`;
                return (
                  <button
                    key={cat.id}
                    onClick={() => handleSelect(viewId)}
                    className={navItemClass(viewId)}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      {cat.label}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800/90 text-slate-400">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* My Shelves (Authenticated Users Only) */}
          {currentUser ? (
            <div>
              <div className="px-3 mb-2 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  My Shelves
                </span>
                <button
                  onClick={() => setIsAddingShelf((v) => !v)}
                  title="Create new shelf"
                  className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {isAddingShelf && (
                <form onSubmit={handleShelfSubmit} className="px-2 mb-2">
                  <input
                    type="text"
                    autoFocus
                    value={newShelfName}
                    onChange={(e) => setNewShelfName(e.target.value)}
                    placeholder="Shelf name..."
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-[#181d2b] border border-indigo-500/50 text-white placeholder-slate-500 focus:outline-none"
                  />
                </form>
              )}

              {shelves.length > 0 ? (
                <div className="space-y-1">
                  {shelves.map((shelf) => {
                    const count = nonHiddenMedia.filter((m) =>
                      m.shelves.includes(shelf.id),
                    ).length;
                    const viewId = `shelf:${shelf.id}`;
                    const isEditing = editingShelfId === shelf.id;
                    const isActive = activeView === viewId;

                    if (isEditing) {
                      return (
                        <form
                          key={shelf.id}
                          onSubmit={(e) => handleRenameSubmit(e, shelf.id)}
                          className="px-2 py-1 flex items-center gap-1"
                        >
                          <input
                            type="text"
                            autoFocus
                            value={editShelfDraft}
                            onChange={(e) => setEditShelfDraft(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Escape') setEditingShelfId(null);
                            }}
                            className="flex-1 min-w-0 px-2 py-1 text-xs rounded-md bg-[#181d2b] border border-indigo-500 text-white focus:outline-none"
                          />
                          <button
                            type="submit"
                            title="Save name"
                            className="p-1 rounded bg-indigo-600 text-white hover:bg-indigo-500"
                          >
                            <Check className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingShelfId(null)}
                            title="Cancel"
                            className="p-1 rounded text-slate-400 hover:text-white"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </form>
                      );
                    }

                    return (
                      <div
                        key={shelf.id}
                        className="group relative flex items-center"
                      >
                        <button
                          onClick={() => handleSelect(viewId)}
                          className={`${navItemClass(viewId)} group-hover:pr-14`}
                        >
                          <span className="flex items-center gap-2.5 truncate">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: shelf.color }}
                            />
                            <span className="truncate">{shelf.name}</span>
                          </span>
                          <span className="text-xs text-slate-500 group-hover:opacity-0 transition-opacity">
                            {count}
                          </span>
                        </button>

                        {/* Rename & Delete Shelf Actions */}
                        <div className="absolute right-2 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={(e) => startEditingShelf(e, shelf)}
                            title="Rename shelf"
                            className={`p-1 rounded transition-colors ${
                              isActive
                                ? 'text-indigo-200 hover:bg-indigo-500'
                                : 'text-slate-400 hover:text-white hover:bg-slate-700'
                            }`}
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteShelf?.(shelf.id);
                            }}
                            title="Delete shelf"
                            className={`p-1 rounded transition-colors ${
                              isActive
                                ? 'text-indigo-200 hover:bg-rose-500 hover:text-white'
                                : 'text-slate-400 hover:text-rose-400 hover:bg-slate-700'
                            }`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="px-3 py-2 text-xs text-slate-500">
                  No shelves yet. Click{' '}
                  <span className="text-slate-300 font-semibold">+</span> to
                  create your first list.
                </div>
              )}
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-[#151924] border border-slate-800/80 space-y-2">
              <div className="text-xs font-semibold text-slate-300">
                Personal Shelves
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Sign in to create custom lists and track your progress.
              </p>
              <button
                onClick={onOpenAuth}
                className="w-full py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign In
              </button>
            </div>
          )}
        </div>

        {/* Footer Reset Demo Button */}
        <div className="p-3 border-t border-slate-800/80">
          <button
            onClick={onResetDemo}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-500 hover:text-slate-300 hover:bg-slate-800/60 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Data
          </button>
        </div>
      </aside>
    </>
  );
}
