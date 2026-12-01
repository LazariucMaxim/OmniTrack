import { useState } from 'react';
import {
  Heart,
  MessageSquare,
  Eye,
  EyeOff,
  Plus,
  Check,
  Send,
  UserPlus,
  UserCheck,
  LogIn,
} from 'lucide-react';
import { TASTE_TWINS } from '../data/mockData';

export default function CommunityView({
  posts,
  media,
  currentUser,
  onOpenAuth,
  onToggleLike,
  onAddReply,
  onCreatePost,
  onQuickPlanMedia,
  onOpenDetail,
}) {
  const [tab, setTab] = useState('for_you');
  const [followedAuthors, setFollowedAuthors] = useState(['Alex Mercer']);
  const [revealedSpoilers, setRevealedSpoilers] = useState({});
  const [replyDrafts, setReplyDrafts] = useState({});
  const [openReplyBox, setOpenReplyBox] = useState({});

  const [selectedMediaId, setSelectedMediaId] = useState(media[0]?.id || '');
  const [postText, setPostText] = useState('');
  const [postSpoiler, setPostSpoiler] = useState('');

  const toggleFollow = (author) => {
    setFollowedAuthors((prev) =>
      prev.includes(author)
        ? prev.filter((a) => a !== author)
        : [...prev, author],
    );
  };

  const visiblePosts = posts
    .filter((p) => {
      if (tab === 'following') return followedAuthors.includes(p.author);
      if (tab === 'discussions')
        return p.replies.length > 0 || Boolean(p.spoiler);
      return true;
    })
    .sort((a, b) => (tab === 'for_you' ? b.tasteMatch - a.tasteMatch : 0));

  const handlePublishPost = (e) => {
    e.preventDefault();
    if (!currentUser) {
      onOpenAuth();
      return;
    }
    if (!postText.trim()) return;
    const targetMedia = media.find((m) => m.id === selectedMediaId) || media[0];
    onCreatePost({
      mediaId: targetMedia.id,
      mediaTitle: targetMedia.title,
      category: targetMedia.category,
      statusLabel:
        targetMedia.status === 'completed'
          ? `Completed${targetMedia.userRating ? ` • ${targetMedia.userRating}/10` : ''}`
          : 'In Progress',
      text: postText.trim(),
      spoiler: postSpoiler.trim(),
    });
    setPostText('');
    setPostSpoiler('');
  };

  const handleReplySubmit = (e, postId) => {
    e.preventDefault();
    if (!currentUser) {
      onOpenAuth();
      return;
    }
    const text = (replyDrafts[postId] || '').trim();
    if (!text) return;
    onAddReply(postId, text);
    setReplyDrafts((prev) => ({ ...prev, [postId]: '' }));
    setOpenReplyBox((prev) => ({ ...prev, [postId]: false }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Community</h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Curated opinions ranked by your Taste Match score.
        </p>

        {/* Sub-navigation Tabs */}
        <div className="flex items-center gap-6 border-b border-slate-800 mt-4">
          {[
            { id: 'for_you', label: 'For You' },
            { id: 'following', label: 'Following' },
            { id: 'discussions', label: 'Discussions' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`pb-2.5 text-sm font-semibold border-b-2 transition-colors ${
                tab === t.id
                  ? 'border-indigo-500 text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Feed + Taste Twins Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-5">
          {/* Quick Opinion Composer */}
          {currentUser ? (
            <form
              onSubmit={handlePublishPost}
              className="p-4 rounded-2xl bg-[#131722] border border-slate-800/90 space-y-3"
            >
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Posting as{' '}
                  <span className="text-indigo-400">{currentUser.name}</span>
                </span>
                <select
                  value={selectedMediaId}
                  onChange={(e) => setSelectedMediaId(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-[#181d2b] border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  {media
                    .filter((m) => !m.hidden)
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.title} ({m.category})
                      </option>
                    ))}
                </select>
              </div>

              <textarea
                rows={2}
                value={postText}
                onChange={(e) => setPostText(e.target.value)}
                placeholder="Write a quick review or recommendation for people with similar taste..."
                className="w-full px-3.5 py-2 rounded-xl bg-[#181d2b] border border-slate-800 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-none"
              />

              <div className="flex items-center justify-between gap-3 flex-wrap">
                <input
                  type="text"
                  value={postSpoiler}
                  onChange={(e) => setPostSpoiler(e.target.value)}
                  placeholder="Optional spoiler text (hidden behind blur)..."
                  className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg bg-[#181d2b] border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  Post
                </button>
              </div>
            </form>
          ) : (
            <div className="p-4 rounded-2xl bg-[#131722] border border-slate-800/90 flex items-center justify-between gap-4">
              <div className="text-xs text-slate-400">
                Sign in to share reviews, reply to threads, and sync your Taste
                Match.
              </div>
              <button
                onClick={onOpenAuth}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign In
              </button>
            </div>
          )}

          {/* Feed Posts */}
          {visiblePosts.map((post) => {
            const linkedMedia = media.find((m) => m.id === post.mediaId);
            const isFollowing = followedAuthors.includes(post.author);
            const spoilerVisible = Boolean(revealedSpoilers[post.id]);
            const isInLibrary =
              linkedMedia &&
              !linkedMedia.hidden &&
              linkedMedia.status !== 'recommended';
            const isOwnPost = currentUser && post.author === currentUser.name;

            return (
              <article
                key={post.id}
                className="p-5 rounded-2xl bg-[#131722] border border-slate-800/90 space-y-4"
              >
                {/* Author Header + Taste Match Badge */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
                      {post.avatarInitials}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-white">
                          {post.author}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-semibold">
                          {post.tasteMatch}% Taste Match
                        </span>
                      </div>
                      <span className="text-xs text-slate-500">
                        {post.createdAt}
                      </span>
                    </div>
                  </div>

                  {!isOwnPost && (
                    <button
                      onClick={() => toggleFollow(post.author)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        isFollowing
                          ? 'bg-slate-800 border-slate-700 text-slate-200'
                          : 'bg-[#181d2b] hover:bg-indigo-600 border-slate-700 text-slate-300 hover:text-white'
                      }`}
                    >
                      {isFollowing ? (
                        <>
                          <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                          Following
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3.5 h-3.5" />
                          Follow
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Embedded Media Box with 1-Click + Planning */}
                {linkedMedia && (
                  <div className="p-3 rounded-xl bg-[#181d2b] border border-slate-800 flex items-center justify-between gap-3">
                    <div
                      onClick={() => onOpenDetail(linkedMedia.id)}
                      className="flex items-center gap-3 min-w-0 cursor-pointer"
                    >
                      <img
                        src={linkedMedia.poster}
                        alt={linkedMedia.title}
                        className="w-11 h-16 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm text-white hover:text-indigo-400 truncate">
                            {linkedMedia.title}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-semibold capitalize">
                            {linkedMedia.category}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 mt-1">
                          {post.statusLabel}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => onQuickPlanMedia(linkedMedia.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 border transition-colors ${
                        isInLibrary
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : 'bg-[#131722] hover:bg-indigo-600 border-slate-700 text-slate-200 hover:text-white'
                      }`}
                    >
                      {isInLibrary ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          {linkedMedia.status.replace('_', ' ')}
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          Planning
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* Review Body */}
                <p className="text-sm text-slate-200 leading-relaxed">
                  {post.text}
                </p>

                {/* Blurred Spoiler Block */}
                {post.spoiler && (
                  <div className="p-3 rounded-xl bg-[#181d2b] border border-slate-800/90 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-semibold uppercase tracking-wider">
                        Spoiler
                      </span>
                      <button
                        onClick={() =>
                          setRevealedSpoilers((prev) => ({
                            ...prev,
                            [post.id]: !prev[post.id],
                          }))
                        }
                        className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300"
                      >
                        {spoilerVisible ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            Hide
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            Reveal spoiler
                          </>
                        )}
                      </button>
                    </div>
                    <p
                      onClick={() =>
                        setRevealedSpoilers((prev) => ({
                          ...prev,
                          [post.id]: true,
                        }))
                      }
                      className={`text-xs text-slate-300 transition-all ${
                        spoilerVisible
                          ? 'blur-none'
                          : 'blur-sm select-none cursor-pointer'
                      }`}
                    >
                      {post.spoiler}
                    </p>
                  </div>
                )}

                {/* Likes & Reply Actions */}
                <div className="flex items-center gap-5 pt-1 text-xs text-slate-400">
                  <button
                    onClick={() => onToggleLike(post.id)}
                    className={`inline-flex items-center gap-1.5 transition-colors ${
                      post.likedByMe
                        ? 'text-rose-400 font-semibold'
                        : 'hover:text-slate-200'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${post.likedByMe ? 'fill-rose-400 text-rose-400' : ''}`}
                    />
                    {post.likes}
                  </button>

                  <button
                    onClick={() =>
                      setOpenReplyBox((prev) => ({
                        ...prev,
                        [post.id]: !prev[post.id],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 hover:text-slate-200 transition-colors"
                  >
                    <MessageSquare className="w-4 h-4" />
                    Reply ({post.replies.length})
                  </button>
                </div>

                {/* Nested Threaded Replies */}
                {post.replies.length > 0 && (
                  <div className="pl-4 border-l-2 border-slate-800 space-y-3 pt-1">
                    {post.replies.map((rep) => (
                      <div key={rep.id} className="space-y-1">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-semibold text-slate-200">
                            {rep.author}
                          </span>
                          <span className="text-slate-500">{rep.time}</span>
                        </div>
                        <p className="text-xs text-slate-300">{rep.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Reply Input */}
                {openReplyBox[post.id] && (
                  <form
                    onSubmit={(e) => handleReplySubmit(e, post.id)}
                    className="flex items-center gap-2 pt-1"
                  >
                    <input
                      type="text"
                      autoFocus
                      value={replyDrafts[post.id] || ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [post.id]: e.target.value,
                        }))
                      }
                      placeholder={
                        currentUser ? 'Write a reply...' : 'Sign in to reply...'
                      }
                      className="flex-1 px-3 py-1.5 rounded-lg bg-[#181d2b] border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
                    >
                      Send
                    </button>
                  </form>
                )}
              </article>
            );
          })}

          {visiblePosts.length === 0 && (
            <div className="p-10 text-center rounded-2xl border border-dashed border-slate-800 text-sm text-slate-500">
              No posts in this tab yet.
            </div>
          )}
        </div>

        {/* Right Widget: Taste Twins */}
        <aside className="p-5 rounded-2xl bg-[#131722] border border-slate-800/90 space-y-4">
          <h2 className="text-base font-bold text-white">Taste Twins</h2>
          <div className="space-y-3.5">
            {TASTE_TWINS.map((twin) => (
              <div key={twin.id} className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-indigo-300 shrink-0">
                  {twin.initials}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white truncate">
                    {twin.name}
                  </div>
                  <div className="text-xs text-emerald-400 font-medium">
                    {twin.match}% Match
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-800/80 text-xs text-slate-400 space-y-1.5">
            <div className="font-semibold text-slate-300">
              Both rated 10/10:
            </div>
            <ul className="space-y-1 text-slate-400 list-disc list-inside">
              <li>Dune: Part Two</li>
              <li>The Witcher 3: Wild Hunt</li>
              <li>Dune (Novel)</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
