import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Star,
  Plus,
  Play,
  Check,
  PauseCircle,
  Ban,
  FolderPlus,
  Layers,
  Infinity as InfinityIcon,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import StarRating from './StarRating';
import { CATEGORIES, INITIAL_MEDIA } from '../data/mockData';
import { generatePosterUrl } from '../utils/posterGenerator';

const STATUS_ACTIONS = [
  { id: 'planning', label: 'Planning', icon: Plus },
  { id: 'in_progress', label: 'In Progress', icon: Play },
  { id: 'on_hold', label: 'On Hold', icon: PauseCircle },
  { id: 'completed', label: 'Completed', icon: Check },
  { id: 'dropped', label: 'Dropped', icon: Ban },
];

export default function MediaDetail({
  item,
  allMedia,
  shelves,
  onBack,
  onSelectMedia,
  onChangeStatus,
  onComplete,
  onSetProgress,
  onRate,
  onToggleShelf,
  onUpdatePauseReason,
  onUpdateMedia,
  onDeleteMedia,
}) {
  const [selectedSeason, setSelectedSeason] = useState(
    item.progress.season || 1,
  );
  const [customHours, setCustomHours] = useState(
    String(item.progress.current || 0),
  );
  const [isEditing, setIsEditing] = useState(false);

  const [editTitle, setEditTitle] = useState(item.title);
  const [editCategory, setEditCategory] = useState(item.category);
  const [editYear, setEditYear] = useState(String(item.year || 2026));
  const [editDuration, setEditDuration] = useState(item.duration || '');
  const [editTotal, setEditTotal] = useState(
    item.progress.total !== null ? String(item.progress.total) : '',
  );
  const [editDirector, setEditDirector] = useState(item.director || '');
  const [editCast, setEditCast] = useState((item.cast || []).join(', '));
  const [editGenres, setEditGenres] = useState((item.genres || []).join(', '));
  const [editPosterUrl, setEditPosterUrl] = useState(item.posterUrl || '');
  const [editSynopsis, setEditSynopsis] = useState(item.synopsis || '');

  useEffect(() => {
    setSelectedSeason(item.progress.season || 1);
    setCustomHours(String(item.progress.current || 0));
    setIsEditing(false);
  }, [item.id, item.progress.season, item.progress.current]);

  const isUserAdded =
    Boolean(item.isCustom) || !INITIAL_MEDIA.some((m) => m.id === item.id);

  const openEditModal = () => {
    setEditTitle(item.title);
    setEditCategory(item.category);
    setEditYear(String(item.year || 2026));
    setEditDuration(item.duration || '');
    setEditTotal(
      item.progress.total !== null ? String(item.progress.total) : '',
    );
    setEditDirector(item.director || '');
    setEditCast((item.cast || []).join(', '));
    setEditGenres((item.genres || []).join(', '));
    setEditPosterUrl(item.posterUrl || '');
    setEditSynopsis(item.synopsis || '');
    setIsEditing(true);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    const cleanTitle = editTitle.trim();
    if (!cleanTitle) return;

    const isNextGame = editCategory === 'games';
    const parsedTotal = isNextGame
      ? null
      : Math.max(1, parseInt(editTotal, 10) || item.progress.total || 1);

    const nextUnit =
      editCategory === 'games'
        ? 'hr.'
        : editCategory === 'books'
          ? 'ch.'
          : editCategory === 'movies'
            ? 'min.'
            : 'ep.';

    const nextCurrent =
      parsedTotal !== null
        ? Math.min(item.progress.current, parsedTotal)
        : item.progress.current;

    const totalChanged = parsedTotal !== item.progress.total;
    const isNextEpisodic =
      editCategory === 'series' || editCategory === 'anime';

    const nextProgress = {
      ...item.progress,
      current: nextCurrent,
      total: parsedTotal,
      unit: nextUnit,
      ...(isNextEpisodic
        ? {
            season: item.progress.season || 1,
            episode: Math.max(1, nextCurrent || 1),
            episodesPerSeason:
              !totalChanged && Array.isArray(item.progress.episodesPerSeason)
                ? item.progress.episodesPerSeason
                : [parsedTotal],
          }
        : {
            season: undefined,
            episode: undefined,
            episodesPerSeason: undefined,
          }),
    };

    const cleanPosterUrl = editPosterUrl.trim();
    const nextPoster =
      cleanPosterUrl || generatePosterUrl(cleanTitle, editCategory);

    onUpdateMedia?.({
      ...item,
      title: cleanTitle,
      category: editCategory,
      year: parseInt(editYear, 10) || item.year,
      duration: editDuration.trim() || item.duration,
      director: editDirector.trim(),
      cast: editCast
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      genres: editGenres
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      synopsis: editSynopsis.trim(),
      posterUrl: cleanPosterUrl,
      poster: nextPoster,
      progress: nextProgress,
    });
    setIsEditing(false);
  };

  const relatedItems = (item.relatedIds || [])
    .map((relId) => allMedia.find((m) => m.id === relId && !m.hidden))
    .filter(Boolean);

  const isEpisodic =
    (item.category === 'series' || item.category === 'anime') &&
    Array.isArray(item.progress.episodesPerSeason);
  const isBook = item.category === 'books';
  const isGame = item.category === 'games';

  const seasonOffset = isEpisodic
    ? item.progress.episodesPerSeason
        .slice(0, selectedSeason - 1)
        .reduce((acc, n) => acc + n, 0)
    : 0;
  const episodesInSelectedSeason = isEpisodic
    ? item.progress.episodesPerSeason[selectedSeason - 1] || 0
    : 0;

  const handleEpisodeClick = (epNumber) => {
    const absoluteTarget = seasonOffset + epNumber;
    const nextCurrent =
      item.progress.current === absoluteTarget
        ? Math.max(0, absoluteTarget - 1)
        : absoluteTarget;
    onSetProgress(item.id, nextCurrent);
  };

  const handleChapterClick = (chNumber) => {
    const nextCurrent =
      item.progress.current === chNumber ? Math.max(0, chNumber - 1) : chNumber;
    onSetProgress(item.id, nextCurrent);
  };

  const handleCustomHoursSubmit = (e) => {
    e.preventDefault();
    const parsed = Math.max(0, parseFloat(customHours) || 0);
    onSetProgress(item.id, Math.round(parsed * 10) / 10);
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Library
        </button>

        {isUserAdded && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openEditModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#151924] hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 transition-colors"
            >
              <Pencil className="w-3.5 h-3.5 text-indigo-400" />
              Edit Details
            </button>

            <button
              type="button"
              onClick={() => onDeleteMedia?.(item.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#151924] hover:bg-rose-500/15 border border-slate-800 hover:border-rose-500/40 text-xs font-semibold text-rose-400 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-800/90 bg-[#131722]">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20 blur-xl scale-110 pointer-events-none"
          style={{ backgroundImage: `url(${item.poster})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0f131d] via-[#0f131d]/90 to-[#0f131d]/70 pointer-events-none" />

        <div className="relative p-6 lg:p-8 flex flex-col md:flex-row gap-6 lg:gap-8">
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
            className="w-40 sm:w-48 aspect-[2/3] rounded-xl object-cover border border-white/10 shadow-2xl shrink-0 mx-auto md:mx-0"
          />

          <div className="flex-1 flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold uppercase">
                  {item.category}
                </span>
                <span className="text-xs text-slate-400">
                  {item.year} • {item.duration} • {item.ageRating}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-white mt-2">
                {item.title}
              </h1>

              <div className="mt-3 space-y-2.5">
                <div className="flex items-center gap-1.5 text-amber-400 font-semibold text-sm">
                  <Star className="w-4 h-4 fill-amber-400" />
                  <span>Community: {item.score.toFixed(1)}</span>
                </div>

                {/* User 1-10 Clickable Star Rating */}
                <div>
                  <div className="text-xs font-medium text-slate-400 mb-1">
                    Your Score:
                  </div>
                  <StarRating
                    value={item.userRating}
                    onChange={(rating) => onRate(item.id, rating)}
                  />
                </div>
              </div>
            </div>

            {/* Status Action Pills */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                {STATUS_ACTIONS.map((act) => {
                  const Icon = act.icon;
                  const active = item.status === act.id;
                  return (
                    <button
                      key={act.id}
                      onClick={() =>
                        act.id === 'completed'
                          ? onComplete(item.id)
                          : onChangeStatus(item.id, act.id)
                      }
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                        active
                          ? act.id === 'completed'
                            ? 'bg-emerald-600 border-emerald-500 text-white'
                            : 'bg-indigo-600 border-indigo-500 text-white'
                          : 'bg-[#181d2b]/90 hover:bg-slate-800 text-slate-300 border-slate-700/80'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {act.label}
                    </button>
                  );
                })}
              </div>

              {/* My Shelves Quick Toggles */}
              {shelves.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap pt-1">
                  <span className="text-xs text-slate-500 inline-flex items-center gap-1 mr-1">
                    <FolderPlus className="w-3.5 h-3.5" />
                    Shelves:
                  </span>
                  {shelves.map((shelf) => {
                    const active = item.shelves.includes(shelf.id);
                    return (
                      <button
                        key={shelf.id}
                        onClick={() => onToggleShelf(item.id, shelf.id)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border transition-colors ${
                          active
                            ? 'bg-slate-800 border-indigo-500/60 text-white'
                            : 'bg-[#151924] border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: shelf.color }}
                        />
                        {shelf.name}
                        {active && (
                          <Check className="w-3 h-3 text-emerald-400" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Progress Tracker Card */}
      <section className="p-6 rounded-2xl bg-[#131722] border border-slate-800/90 space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              Progress Tracker
              {isGame && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30 text-[11px] font-medium">
                  <InfinityIcon className="w-3 h-3" />
                  No hour limit
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {isGame
                ? `Total time logged: ${item.progress.current} hr.`
                : isEpisodic
                  ? `Season ${item.progress.season}, Episode ${item.progress.episode} • ${item.progress.current} of ${item.progress.total} episodes watched`
                  : isBook
                    ? `Chapter ${item.progress.current} of ${item.progress.total} read`
                    : `${item.progress.current} of ${item.progress.total} min. watched`}
            </p>
          </div>

          {/* Step Controls */}
          {!isGame ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  onSetProgress(
                    item.id,
                    Math.max(
                      0,
                      item.progress.current -
                        (item.category === 'movies' ? 15 : 1),
                    ),
                  )
                }
                className="px-3 py-1.5 rounded-lg bg-[#181d2b] hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300"
              >
                {item.category === 'movies' ? '-15 min.' : '-1'}
              </button>
              <button
                onClick={() =>
                  onSetProgress(
                    item.id,
                    Math.min(
                      item.progress.total,
                      item.progress.current +
                        (item.category === 'movies' ? 15 : 1),
                    ),
                  )
                }
                className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
              >
                {item.category === 'movies'
                  ? '+15 min.'
                  : isBook
                    ? '+1 Chapter'
                    : '+1 Episode'}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 flex-wrap">
              {[-1, 0.5, 1, 2].map((delta) => (
                <button
                  key={delta}
                  onClick={() =>
                    onSetProgress(
                      item.id,
                      Math.max(
                        0,
                        Math.round((item.progress.current + delta) * 10) / 10,
                      ),
                    )
                  }
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    delta < 0
                      ? 'bg-[#181d2b] hover:bg-slate-800 border-slate-700 text-slate-300'
                      : 'bg-indigo-600/20 hover:bg-indigo-600 border-indigo-500/40 text-indigo-300 hover:text-white'
                  }`}
                >
                  {delta > 0 ? `+${delta} hr.` : `${delta} hr.`}
                </button>
              ))}
              <form
                onSubmit={handleCustomHoursSubmit}
                className="flex items-center gap-1.5 ml-1"
              >
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={customHours}
                  onChange={(e) => setCustomHours(e.target.value)}
                  className="w-20 px-2.5 py-1.5 rounded-lg bg-[#181d2b] border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200"
                >
                  Set
                </button>
              </form>
            </div>
          )}
        </div>

        {/* TV Series / Anime Season Tabs + Clickable Episode Grid */}
        {isEpisodic && (
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-2 flex-wrap">
              {item.progress.episodesPerSeason.map((epCount, idx) => {
                const sNum = idx + 1;
                const sStart = item.progress.episodesPerSeason
                  .slice(0, idx)
                  .reduce((a, b) => a + b, 0);
                const watchedInSeason = Math.max(
                  0,
                  Math.min(epCount, item.progress.current - sStart),
                );
                const active = selectedSeason === sNum;

                return (
                  <button
                    key={sNum}
                    onClick={() => setSelectedSeason(sNum)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-indigo-600 border-indigo-500 text-white'
                        : 'bg-[#181d2b] border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Season {sNum} ({watchedInSeason}/{epCount})
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {Array.from({ length: episodesInSelectedSeason }, (_, i) => {
                const epNum = i + 1;
                const watched = seasonOffset + epNum <= item.progress.current;
                return (
                  <button
                    key={epNum}
                    onClick={() => handleEpisodeClick(epNum)}
                    className={`py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      watched
                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                        : 'bg-[#181d2b] hover:bg-slate-800 border-slate-800 text-slate-400'
                    }`}
                  >
                    E{epNum}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Books Clickable Chapter Grid */}
        {isBook && (
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 pt-2">
            {Array.from({ length: item.progress.total }, (_, i) => {
              const chNum = i + 1;
              const read = chNum <= item.progress.current;
              return (
                <button
                  key={chNum}
                  onClick={() => handleChapterClick(chNum)}
                  className={`py-2 rounded-lg text-xs font-semibold border transition-colors ${
                    read
                      ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                      : 'bg-[#181d2b] hover:bg-slate-800 border-slate-800 text-slate-400'
                  }`}
                >
                  Ch. {chNum}
                </button>
              );
            })}
          </div>
        )}

        {/* Pause Reason Note (when On Hold) */}
        {item.status === 'on_hold' && (
          <div className="pt-2">
            <label className="block text-xs font-medium text-amber-300 mb-1.5">
              Pause Note (shown in Unfinished Hub)
            </label>
            <input
              type="text"
              value={item.pauseReason || ''}
              onChange={(e) => onUpdatePauseReason(item.id, e.target.value)}
              placeholder="Why did you pause this? e.g. Waiting for next season..."
              className="w-full px-3.5 py-2 rounded-lg bg-[#181d2b] border border-amber-500/40 text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
            />
          </div>
        )}
      </section>

      {/* Bottom 2-Column Metadata & Cross-Media Connections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 rounded-2xl bg-[#131722] border border-slate-800/90 space-y-5">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Synopsis
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              {item.synopsis}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800/80">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                {isBook ? 'Author' : isGame ? 'Studio' : 'Director / Creator'}
              </h4>
              <p className="text-sm text-slate-200">{item.director || '—'}</p>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                {isBook ? 'Key Characters' : 'Cast & Voice'}
              </h4>
              <p className="text-sm text-slate-200">
                {item.cast && item.cast.length > 0 ? item.cast.join(', ') : '—'}
              </p>
            </div>
          </div>

          {item.genres && item.genres.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              {item.genres.map((g) => (
                <span
                  key={g}
                  className="px-2.5 py-1 rounded-md bg-[#181d2b] border border-slate-800 text-xs text-slate-300"
                >
                  {g}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Cross-Media Connections */}
        <div className="p-6 rounded-2xl bg-[#131722] border border-slate-800/90 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
            Cross-Media Connections
          </h3>

          {relatedItems.length > 0 ? (
            <div className="space-y-3">
              {relatedItems.map((rel) => (
                <button
                  key={rel.id}
                  onClick={() => onSelectMedia(rel.id)}
                  className="w-full p-2.5 rounded-xl bg-[#181d2b] hover:bg-slate-800/90 border border-slate-800 flex items-center gap-3 text-left transition-colors"
                >
                  <img
                    src={rel.poster}
                    alt={rel.title}
                    className="w-11 h-16 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white truncate">
                      {rel.title}
                    </div>
                    <div className="text-xs text-indigo-400 capitalize mt-0.5">
                      {rel.category}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 capitalize">
                      {rel.status.replace('_', ' ')}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 leading-relaxed">
              No linked adaptations or spin-offs in your library yet.
            </p>
          )}
        </div>
      </div>

      {/* Edit Media Details Modal */}
      {isUserAdded && isEditing && (
        <div
          onClick={() => setIsEditing(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-[#131722] border border-slate-800 p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">
                Edit Media Details
              </h2>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-slate-400 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#181d2b] border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-400 mb-1">
                    Category
                  </label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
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
                  <label className="block font-medium text-slate-400 mb-1">
                    Release Year
                  </label>
                  <input
                    type="number"
                    value={editYear}
                    onChange={(e) => setEditYear(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#181d2b] border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-400 mb-1">
                    Duration / Format
                  </label>
                  <input
                    type="text"
                    value={editDuration}
                    onChange={(e) => setEditDuration(e.target.value)}
                    placeholder="e.g. 2h 15m or 2 Seasons"
                    className="w-full px-3 py-2 rounded-lg bg-[#181d2b] border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {editCategory !== 'games' && (
                  <div>
                    <label className="block font-medium text-slate-400 mb-1">
                      Total{' '}
                      {editCategory === 'books'
                        ? 'Chapters'
                        : editCategory === 'movies'
                          ? 'Minutes'
                          : 'Episodes'}
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={editTotal}
                      onChange={(e) => setEditTotal(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#181d2b] border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-400 mb-1">
                    {editCategory === 'books'
                      ? 'Author'
                      : editCategory === 'games'
                        ? 'Studio'
                        : 'Director'}
                  </label>
                  <input
                    type="text"
                    value={editDirector}
                    onChange={(e) => setEditDirector(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#181d2b] border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-400 mb-1">
                    Genres (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={editGenres}
                    onChange={(e) => setEditGenres(e.target.value)}
                    placeholder="Sci-Fi, Thriller"
                    className="w-full px-3 py-2 rounded-lg bg-[#181d2b] border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">
                  {editCategory === 'books' ? 'Characters' : 'Cast'}{' '}
                  (comma-separated)
                </label>
                <input
                  type="text"
                  value={editCast}
                  onChange={(e) => setEditCast(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#181d2b] border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">
                  Custom Poster URL (optional)
                </label>
                <input
                  type="url"
                  value={editPosterUrl}
                  onChange={(e) => setEditPosterUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-lg bg-[#181d2b] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">
                  Synopsis
                </label>
                <textarea
                  rows={3}
                  value={editSynopsis}
                  onChange={(e) => setEditSynopsis(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#181d2b] border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
