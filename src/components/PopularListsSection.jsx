import { BookmarkPlus, Check, Sparkles } from 'lucide-react';
import { POPULAR_LISTS } from '../data/mockData';

export default function PopularListsSection({
  category,
  media,
  shelves,
  onSaveListAsShelf,
  onOpenDetail,
}) {
  const lists = POPULAR_LISTS.filter((list) => list.category === category);
  if (lists.length === 0) return null;

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-indigo-400" />
        <h2 className="text-base font-semibold text-white">Popular Lists</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {lists.map((list) => {
          const items = list.mediaIds
            .map((id) => media.find((m) => m.id === id))
            .filter(Boolean);

          const alreadySaved = shelves.some(
            (s) => s.name.toLowerCase() === list.title.toLowerCase(),
          );

          return (
            <div
              key={list.id}
              className="p-4 rounded-2xl bg-[#131722] border border-slate-800/90 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-white truncate">
                    {list.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Curated by {list.curator} • {list.saves} saves
                  </p>
                </div>

                <button
                  onClick={() => onSaveListAsShelf(list)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors shrink-0 ${
                    alreadySaved
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : 'bg-indigo-600/20 hover:bg-indigo-600 border-indigo-500/40 text-indigo-300 hover:text-white'
                  }`}
                >
                  {alreadySaved ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Saved in Shelves
                    </>
                  ) : (
                    <>
                      <BookmarkPlus className="w-3.5 h-3.5" />
                      Save to My Shelves
                    </>
                  )}
                </button>
              </div>

              {/* 3-Poster Collage Preview */}
              <div className="grid grid-cols-3 gap-2.5">
                {items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenDetail(item.id)}
                    className="group relative aspect-[2/3] rounded-xl overflow-hidden bg-[#181d2b] border border-slate-800 text-left"
                  >
                    <img
                      src={item.poster}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/90 via-black/50 to-transparent">
                      <div className="text-[11px] font-semibold text-white line-clamp-1">
                        {item.title}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
