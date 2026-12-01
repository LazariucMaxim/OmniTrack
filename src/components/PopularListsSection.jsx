import { FolderPlus, Check, Users } from 'lucide-react';
import { findUserByName, POPULAR_LISTS } from '../data/mockData';
import { generatePosterUrl } from '../utils/posterGenerator';

export default function PopularListsSection({
  category,
  media,
  shelves,
  onSaveListAsShelf,
  onOpenDetail,
  onOpenProfile,
}) {
  const lists = POPULAR_LISTS.filter((l) => l.category === category);
  if (lists.length === 0) return null;

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <Users className="w-4 h-4 text-indigo-400" />
        <h2 className="text-base font-semibold text-white">
          Popular Community Lists
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {lists.map((list) => {
          const items = list.mediaIds
            .map((id) => media.find((m) => m.id === id))
            .filter(Boolean);
          const isSaved = shelves.some(
            (s) => s.name.toLowerCase() === list.title.toLowerCase(),
          );
          const curatorUser = findUserByName(list.curator);

          return (
            <div
              key={list.id}
              className="p-4 rounded-2xl bg-[#131722] border border-slate-800/90 flex items-center justify-between gap-4"
            >
              <div className="min-w-0 flex-1 space-y-2.5">
                <div>
                  <h3 className="text-sm font-bold text-white truncate">
                    {list.title}
                  </h3>
                  <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                    <span>Curated by</span>
                    {curatorUser ? (
                      <button
                        type="button"
                        onClick={() => onOpenProfile?.(curatorUser.id)}
                        className="text-indigo-400 hover:text-indigo-300 font-semibold hover:underline"
                      >
                        {list.curator}
                      </button>
                    ) : (
                      <span className="text-slate-300">{list.curator}</span>
                    )}
                    <span>• {list.saves} saves</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onOpenDetail(item.id)}
                      title={item.title}
                      className="w-10 h-14 rounded-lg overflow-hidden border border-slate-800 hover:border-indigo-500 transition-colors shrink-0"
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
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSaveListAsShelf(list)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors shrink-0 ${
                  isSaved
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                    : 'bg-indigo-600/20 hover:bg-indigo-600 border-indigo-500/40 text-indigo-300 hover:text-white'
                }`}
              >
                {isSaved ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Saved
                  </>
                ) : (
                  <>
                    <FolderPlus className="w-3.5 h-3.5" />
                    Save Shelf
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
