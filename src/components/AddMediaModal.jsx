import { useState } from 'react';
import { X } from 'lucide-react';
import { CATEGORIES } from '../data/mockData';
import { generatePosterUrl } from '../utils/posterGenerator';

export default function AddMediaModal({ isOpen, onClose, shelves, onAdd }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('movies');
  const [status, setStatus] = useState('planning');
  const [totalUnits, setTotalUnits] = useState(12);
  const [currentUnits, setCurrentUnits] = useState(0);
  const [posterUrl, setPosterUrl] = useState('');
  const [selectedShelf, setSelectedShelf] = useState('');

  if (!isOpen) return null;

  const handleCategoryChange = (nextCat) => {
    setCategory(nextCat);
    if (nextCat === 'movies') setTotalUnits(120);
    else if (nextCat === 'series' || nextCat === 'anime') setTotalUnits(12);
    else if (nextCat === 'books') setTotalUnits(25);
    else setTotalUnits(0);
    setCurrentUnits(0);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    const total = Math.max(1, Number(totalUnits) || 1);
    const current = Math.max(0, Number(currentUnits) || 0);

    let progress;
    if (category === 'games') {
      progress = { current, total: null, unit: 'hr.' };
    } else if (category === 'books') {
      const clamped = status === 'completed' ? total : Math.min(total, current);
      progress = { current: clamped, total, unit: 'ch.' };
    } else if (category === 'series' || category === 'anime') {
      const clamped = status === 'completed' ? total : Math.min(total, current);
      progress = {
        season: 1,
        episode: Math.max(1, clamped),
        current: clamped,
        total,
        unit: 'ep.',
        episodesPerSeason: [total],
      };
    } else {
      const clamped = status === 'completed' ? total : Math.min(total, current);
      progress = { current: clamped, total, unit: 'min.' };
    }

    const newItem = {
      id: `m-${Date.now()}`,
      title: cleanTitle,
      category,
      year: new Date().getFullYear(),
      duration:
        category === 'games'
          ? 'Video Game'
          : category === 'books'
            ? `${total} Chapters`
            : category === 'movies'
              ? `${total}m`
              : '1 Season',
      ageRating: 'NR',
      score: 8.5,
      userRating: null,
      status,
      progress,
      shelves: selectedShelf ? [selectedShelf] : [],
      hidden: false,
      pauseReason: '',
      director: 'Added Manually',
      cast: [],
      genres: [CATEGORIES.find((c) => c.id === category)?.label || 'Media'],
      synopsis: 'Added manually to your personal OmniTrack library.',
      relatedIds: [],
      posterUrl: posterUrl.trim(),
      poster: posterUrl.trim() || generatePosterUrl(cleanTitle, category),
    };

    onAdd(newItem);
    setTitle('');
    setPosterUrl('');
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-[#131722] border border-slate-800 p-6 shadow-2xl space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Add Media to Library</h2>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Title
            </label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Interstellar, Silo, Hades II..."
              className="w-full px-3.5 py-2 rounded-lg bg-[#181d2b] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#181d2b] border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#181d2b] border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="planning">Planning</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="on_hold">On Hold</option>
              </select>
            </div>
          </div>

          {/* Dynamic Progress Fields per Category */}
          {category === 'games' ? (
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Hours Played (No limit)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={currentUnits}
                onChange={(e) => setCurrentUnits(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg bg-[#181d2b] border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  {category === 'books'
                    ? 'Current Chapter'
                    : category === 'movies'
                      ? 'Minutes Watched'
                      : 'Current Episode'}
                </label>
                <input
                  type="number"
                  min="0"
                  value={currentUnits}
                  onChange={(e) => setCurrentUnits(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#181d2b] border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  {category === 'books'
                    ? 'Total Chapters'
                    : category === 'movies'
                      ? 'Runtime (min.)'
                      : 'Total Episodes'}
                </label>
                <input
                  type="number"
                  min="1"
                  value={totalUnits}
                  onChange={(e) => setTotalUnits(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#181d2b] border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Add to Shelf (Optional)
              </label>
              <select
                value={selectedShelf}
                onChange={(e) => setSelectedShelf(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#181d2b] border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="">None</option>
                {shelves.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Poster URL (Optional)
              </label>
              <input
                type="url"
                value={posterUrl}
                onChange={(e) => setPosterUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-lg bg-[#181d2b] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
            >
              Add to Library
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
