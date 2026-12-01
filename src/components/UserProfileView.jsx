import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Sparkles,
  FolderPlus,
  Check,
  Plus,
  Star,
  UserPlus,
  UserCheck,
  MessageSquare,
} from 'lucide-react';
import { generatePosterUrl } from '../utils/posterGenerator';

const PROFILE_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'completed', label: 'Completed' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'planning', label: 'Planning' },
  { id: 'on_hold', label: 'On Hold' },
];

export default function UserProfileView({
  profileUser,
  profileMedia = [],
  profileShelves = [],
  posts = [],
  currentUser,
  myShelves = [],
  isFollowing = false,
  onToggleFollow,
  onBack,
  onCloneShelf,
  onQuickAddMedia,
  onOpenDetail,
}) {
  const [statusFilter, setStatusFilter] = useState('all');

  const isOwnProfile = currentUser?.id === profileUser.id;
  const effectiveFollowing = Boolean(currentUser) && Boolean(isFollowing);

  const trackedMedia = useMemo(
    () => profileMedia.filter((m) => !m.hidden && m.status !== 'recommended'),
    [profileMedia],
  );

  const stats = useMemo(() => {
    const completed = trackedMedia.filter(
      (m) => m.status === 'completed',
    ).length;
    const inProgress = trackedMedia.filter(
      (m) => m.status === 'in_progress',
    ).length;
    const rated = trackedMedia.filter(
      (m) => m.userRating !== null && m.userRating !== undefined,
    );
    const avgRating =
      rated.length > 0
        ? (
            rated.reduce((sum, m) => sum + m.userRating, 0) / rated.length
          ).toFixed(1)
        : '—';

    return {
      total: trackedMedia.length,
      completed,
      inProgress,
      avgRating,
    };
  }, [trackedMedia]);

  const visibleItems = useMemo(() => {
    if (statusFilter === 'all') return trackedMedia;
    return trackedMedia.filter((m) => m.status === statusFilter);
  }, [trackedMedia, statusFilter]);

  const userPosts = useMemo(
    () =>
      posts.filter(
        (p) => p.author.toLowerCase() === profileUser.name.toLowerCase(),
      ),
    [posts, profileUser.name],
  );

  return (
    <div className="space-y-8">
      {/* Top Back Button */}
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
      </div>

      {/* Profile Header Banner */}
      <div className="relative rounded-2xl overflow-hidden bg-[#131722] border border-slate-800/90 p-6 sm:p-8 shadow-xl">
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-r from-indigo-600/25 via-purple-600/20 to-sky-600/20 pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-5 pt-4">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-2xl font-bold text-white shadow-lg shrink-0 border-2 border-[#131722]">
              {profileUser.initials}
            </div>

            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-bold text-white">
                  {profileUser.name}
                </h1>
                <span className="text-xs text-slate-400">
                  {profileUser.handle}
                </span>

                {isOwnProfile ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-[11px] font-semibold text-indigo-300">
                    Your Profile
                  </span>
                ) : (
                  profileUser.tasteMatch && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-semibold text-emerald-300">
                      <Sparkles className="w-3 h-3" />
                      {profileUser.tasteMatch}% Taste Match
                    </span>
                  )
                )}
              </div>

              {profileUser.bio && (
                <p className="text-sm text-slate-300 mt-1.5 max-w-2xl">
                  {profileUser.bio}
                </p>
              )}
            </div>
          </div>

          {!isOwnProfile && (
            <button
              type="button"
              onClick={() => onToggleFollow?.(profileUser.name)}
              title={!currentUser ? 'Sign in to follow users' : undefined}
              className={`relative z-10 cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-colors self-start sm:self-auto ${
                !currentUser
                  ? 'bg-[#181d2b]/70 border-slate-800 text-slate-400 hover:text-white hover:border-indigo-500/60'
                  : effectiveFollowing
                    ? 'bg-[#181d2b] border-slate-700 text-slate-200 hover:bg-slate-800'
                    : 'bg-indigo-600 hover:bg-indigo-500 border-indigo-500 text-white'
              }`}
            >
              {effectiveFollowing ? (
                <>
                  <UserCheck className="w-4 h-4 text-emerald-400" />
                  Following
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  {currentUser ? 'Follow' : 'Sign in to Follow'}
                </>
              )}
            </button>
          )}
        </div>

        {/* Quick Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-800/80">
          <div className="p-3 rounded-xl bg-[#181d2b]/80 border border-slate-800">
            <div className="text-[11px] text-slate-400">Tracked Titles</div>
            <div className="text-lg font-bold text-white mt-0.5">
              {stats.total}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[#181d2b]/80 border border-slate-800">
            <div className="text-[11px] text-slate-400">Completed</div>
            <div className="text-lg font-bold text-emerald-400 mt-0.5">
              {stats.completed}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[#181d2b]/80 border border-slate-800">
            <div className="text-[11px] text-slate-400">In Progress</div>
            <div className="text-lg font-bold text-indigo-400 mt-0.5">
              {stats.inProgress}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[#181d2b]/80 border border-slate-800">
            <div className="text-[11px] text-slate-400">Mean Score</div>
            <div className="text-lg font-bold text-amber-400 mt-0.5">
              {stats.avgRating}
            </div>
          </div>
        </div>
      </div>

      {/* Public Shelves */}
      {profileShelves.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-bold text-white">
            {profileUser.name.split(' ')[0]}&apos;s Shelves
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {profileShelves.map((shelf) => {
              const shelfItems = profileMedia.filter(
                (m) => !m.hidden && m.shelves.includes(shelf.id),
              );
              const alreadySaved = myShelves.some(
                (s) => s.name.toLowerCase() === shelf.name.toLowerCase(),
              );

              return (
                <div
                  key={shelf.id}
                  className="p-4 rounded-2xl bg-[#131722] border border-slate-800/90 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: shelf.color }}
                        />
                        <h3 className="text-sm font-bold text-white truncate">
                          {shelf.name}
                        </h3>
                      </div>
                      <span className="text-xs text-slate-500 shrink-0">
                        {shelfItems.length} titles
                      </span>
                    </div>

                    {/* Mini Poster Strip */}
                    {shelfItems.length > 0 && (
                      <div className="flex items-center gap-2 mt-3">
                        {shelfItems.slice(0, 4).map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => onOpenDetail?.(m.id)}
                            title={m.title}
                            className="w-11 h-16 rounded-lg overflow-hidden border border-slate-800 hover:border-indigo-500 transition-colors shrink-0"
                          >
                            <img
                              src={m.poster}
                              alt={m.title}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = generatePosterUrl(
                                  m.title,
                                  m.category,
                                );
                              }}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {!isOwnProfile && (
                    <button
                      type="button"
                      onClick={() =>
                        onCloneShelf?.({
                          title: shelf.name,
                          color: shelf.color,
                          mediaIds: shelfItems.map((m) => m.id),
                        })
                      }
                      className={`w-full py-2 px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 border transition-colors ${
                        alreadySaved
                          ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                          : 'bg-[#181d2b] hover:bg-indigo-600 border-slate-700 hover:border-indigo-500 text-slate-200 hover:text-white'
                      }`}
                    >
                      {alreadySaved ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          Saved to My Shelves
                        </>
                      ) : (
                        <>
                          <FolderPlus className="w-3.5 h-3.5 text-indigo-400" />
                          Copy to My Shelves
                        </>
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* User's Tracked Media Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h2 className="text-base font-bold text-white">
            Library &amp; Ratings
          </h2>

          <div className="flex items-center gap-1.5 flex-wrap">
            {PROFILE_FILTERS.map((f) => {
              const active = statusFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    active
                      ? 'bg-indigo-600 text-white'
                      : 'bg-[#151924] text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        {visibleItems.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
            {visibleItems.map((item) => {
              const isCompleted = item.status === 'completed';
              const { current, total, unit, season, episode } = item.progress;
              const progressLabel =
                item.category === 'games'
                  ? `${current} hr. played`
                  : season && episode
                    ? `S${season} E${episode} • ${current}/${total} ${unit}`
                    : `${current}/${total} ${unit}`;

              return (
                <div key={item.id} className="group flex flex-col">
                  <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-[#151924] border border-slate-800/80 shadow-lg">
                    <div
                      onClick={() => onOpenDetail?.(item.id)}
                      className="w-full h-full cursor-pointer"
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

                    {/* User's Personal Rating Badge */}
                    {item.userRating && (
                      <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-sm border border-amber-500/30 flex items-center gap-1 text-xs font-bold text-amber-400 pointer-events-none">
                        <Star className="w-3 h-3 fill-amber-400" />
                        {item.userRating}/10
                      </div>
                    )}

                    {/* Status Badge */}
                    <div
                      className={`absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide backdrop-blur-sm pointer-events-none ${
                        isCompleted
                          ? 'bg-emerald-500/85 text-white'
                          : item.status === 'on_hold'
                            ? 'bg-amber-500/85 text-slate-950'
                            : 'bg-indigo-600/85 text-white'
                      }`}
                    >
                      {item.status.replace('_', ' ')}
                    </div>

                    {/* Quick Add to My Planning */}
                    {!isOwnProfile && (
                      <button
                        type="button"
                        onClick={() => onQuickAddMedia?.(item.id)}
                        title="Add to my Planning list"
                        className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-lg bg-slate-900/90 hover:bg-indigo-600 text-slate-200 hover:text-white border border-white/15 backdrop-blur-sm flex items-center justify-center transition-colors shadow-md"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="mt-2.5 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => onOpenDetail?.(item.id)}
                      className="text-left font-semibold text-sm text-slate-100 hover:text-indigo-400 transition-colors line-clamp-1"
                    >
                      {item.title}
                    </button>
                    <div className="text-[11px] text-slate-400 truncate">
                      {progressLabel}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-12 text-center text-sm text-slate-500 border border-dashed border-slate-800 rounded-2xl">
            No titles in this status yet.
          </div>
        )}
      </section>

      {/* User's Recent Community Posts */}
      {userPosts.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-indigo-400" />
            <h2 className="text-base font-bold text-white">
              Recent Reviews &amp; Notes
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {userPosts.map((post) => (
              <div
                key={post.id}
                className="p-4 rounded-2xl bg-[#131722] border border-slate-800/90 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => onOpenDetail?.(post.mediaId)}
                    className="font-bold text-indigo-400 hover:text-indigo-300 truncate"
                  >
                    {post.mediaTitle}
                  </button>
                  <span className="text-slate-500 shrink-0">
                    {post.createdAt}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {post.text}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
