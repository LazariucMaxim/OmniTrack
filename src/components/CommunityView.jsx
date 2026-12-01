import { useMemo, useState } from 'react';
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
  Sparkles,
  Users,
  MessagesSquare,
} from 'lucide-react';
import {
  COMMUNITY_POSTS,
  findUserByName,
  getTasteTwinsForUser,
  PUBLIC_USERS,
} from '../data/mockData';

const DISCUSSION_TAGS = ['All', 'Theory', 'Debate', 'Recommendation'];

const TAG_STYLES = {
  Theory: 'bg-purple-500/15 border-purple-500/30 text-purple-300',
  Debate: 'bg-amber-500/15 border-amber-500/30 text-amber-300',
  Recommendation: 'bg-sky-500/15 border-sky-500/30 text-sky-300',
};

export default function CommunityView({
                                        posts,
                                        media,
                                        currentUser,
                                        followedAuthors = [],
                                        onToggleFollow,
                                        onOpenAuth,
                                        onToggleLike,
                                        onAddReply,
                                        onCreatePost,
                                        onQuickPlanMedia,
                                        onOpenDetail,
                                        onOpenProfile,
                                      }) {
  const [tab, setTab] = useState('for_you');
  const [forYouFilter, setForYouFilter] = useState('all');
  const [discussionTag, setDiscussionTag] = useState('All');

  const [revealedSpoilers, setRevealedSpoilers] = useState({});
  const [replyDrafts, setReplyDrafts] = useState({});
  const [openReplyBox, setOpenReplyBox] = useState({});

  const [selectedMediaId, setSelectedMediaId] = useState(media[0]?.id || '');
  const [topicTitle, setTopicTitle] = useState('');
  const [selectedTag, setSelectedTag] = useState('Theory');
  const [postText, setPostText] = useState('');
  const [postSpoiler, setPostSpoiler] = useState('');

  const activeFollowing = useMemo(
    () => (currentUser ? followedAuthors : []),
    [currentUser, followedAuthors],
  );

  const tasteProfile = useMemo(
    () => getTasteTwinsForUser(currentUser),
    [currentUser],
  );

  const allPosts = useMemo(() => {
    const existingIds = new Set(posts.map((p) => p.id));
    const missingSeeded = COMMUNITY_POSTS.filter((p) => !existingIds.has(p.id));
    return [...posts, ...missingSeeded];
  }, [posts]);

  const handleAuthorClick = (authorName) => {
    const user = findUserByName(authorName);
    if (user) {
      onOpenProfile?.(user.id);
    }
  };

  const tabBuckets = useMemo(() => {
    const forYou = allPosts
      .filter((p) => (p.kind || 'review') === 'review')
      .sort((a, b) => b.tasteMatch - a.tasteMatch);

    const following = !currentUser
      ? []
      : allPosts.filter(
        (p) =>
          activeFollowing.includes(p.author) || p.author === currentUser.name,
      );

    const discussions = allPosts.filter(
      (p) => p.kind === 'discussion' || p.replies.length >= 2,
    );

    return { forYou, following, discussions };
  }, [allPosts, activeFollowing, currentUser]);

  const visiblePosts = useMemo(() => {
    if (tab === 'for_you') {
      return tabBuckets.forYou.filter((p) => {
        if (forYouFilter === 'high_match') return p.tasteMatch >= 88;
        if (forYouFilter === 'in_library') {
          const item = media.find((m) => m.id === p.mediaId);
          return item && !item.hidden && item.status !== 'recommended';
        }
        return true;
      });
    }

    if (tab === 'following') {
      return tabBuckets.following;
    }

    return tabBuckets.discussions.filter((p) => {
      if (discussionTag === 'All') return true;
      return (p.tag || 'Debate') === discussionTag;
    });
  }, [tab, tabBuckets, forYouFilter, discussionTag, media]);

  const suggestedAuthors = useMemo(() => {
    if (!currentUser) return [];
    return PUBLIC_USERS.filter(
      (u) => u.id !== currentUser.id && !activeFollowing.includes(u.name),
    );
  }, [currentUser, activeFollowing]);

  const handlePublishPost = (e) => {
    e.preventDefault();
    if (!currentUser) {
      onOpenAuth?.();
      return;
    }
    if (!postText.trim()) return;
    const isDiscussion = tab === 'discussions';
    if (isDiscussion && !topicTitle.trim()) return;

    const targetMedia = media.find((m) => m.id === selectedMediaId) || media[0];
    onCreatePost({
      kind: isDiscussion ? 'discussion' : 'review',
      ...(isDiscussion
        ? {
          topicTitle: topicTitle.trim(),
          tag: selectedTag,
        }
        : {}),
      mediaId: targetMedia.id,
      mediaTitle: targetMedia.title,
      category: targetMedia.category,
      statusLabel: isDiscussion
        ? `${selectedTag} Thread`
        : targetMedia.status === 'completed'
          ? `Completed${targetMedia.userRating ? ` • ${targetMedia.userRating}/10` : ''}`
          : 'In Progress',
      text: postText.trim(),
      spoiler: postSpoiler.trim(),
    });

    setTopicTitle('');
    setPostText('');
    setPostSpoiler('');
  };

  const handleReplySubmit = (e, postId) => {
    e.preventDefault();
    if (!currentUser) {
      onOpenAuth?.();
      return;
    }
    const text = (replyDrafts[postId] || '').trim();
    if (!text) return;
    onAddReply(postId, text);
    setReplyDrafts((prev) => ({ ...prev, [postId]: '' }));
    setOpenReplyBox((prev) => ({ ...prev, [postId]: false }));
  };

  const tabDescription =
    tab === 'for_you'
      ? 'Reviews & recommendations across the community ranked by your Taste Match %.'
      : tab === 'following'
        ? currentUser
          ? `Chronological feed from the ${activeFollowing.length} people you follow.`
          : 'Sign in to follow members and view your Following feed.'
        : 'Open threads, episode theories, and community debates with expanded replies.';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Community</h1>
        <p className="text-sm text-slate-400 mt-0.5">{tabDescription}</p>

        {/* Sub-navigation Tabs with Live Counters */}
        <div className="flex items-center gap-6 border-b border-slate-800 mt-4">
          {[
            {
              id: 'for_you',
              label: 'For You',
              count: tabBuckets.forYou.length,
            },
            {
              id: 'following',
              label: 'Following',
              count: tabBuckets.following.length,
            },
            {
              id: 'discussions',
              label: 'Discussions',
              count: tabBuckets.discussions.length,
            },
          ].map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`pb-2.5 text-sm font-semibold border-b-2 inline-flex items-center gap-2 transition-colors ${
                  active
                    ? 'border-indigo-500 text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>{t.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[11px] ${
                    active
                      ? 'bg-indigo-500/25 text-indigo-300'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Feed + Taste Twins Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-5">
          {/* Tab-Specific Sub-Header Controls */}
          {tab === 'for_you' && (
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                {[
                  { id: 'all', label: 'All Matches' },
                  { id: 'high_match', label: '88%+ Taste Match' },
                  { id: 'in_library', label: 'About My Titles' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setForYouFilter(f.id)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                      forYouFilter === f.id
                        ? 'bg-indigo-600 border-indigo-500 text-white'
                        : 'bg-[#131722] border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                Sorted by Taste Match
              </span>
            </div>
          )}

          {tab === 'following' && (
            <div className="p-4 rounded-2xl bg-[#131722] border border-slate-800/90 space-y-3">
              {!currentUser ? (
                <div className="flex items-center justify-between gap-4">
                  <div className="text-xs text-slate-400">
                    Guests cannot follow users or maintain a Following feed.
                    Sign in to manage your subscriptions.
                  </div>
                  <button
                    type="button"
                    onClick={onOpenAuth}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shrink-0"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    Sign In
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300 inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-indigo-400" />
                      Following ({activeFollowing.length})
                    </span>
                    <span className="text-slate-500">
                      Click a name to visit profile
                    </span>
                  </div>

                  {activeFollowing.length > 0 ? (
                    <div className="flex items-center gap-2 flex-wrap">
                      {activeFollowing.map((author) => (
                        <div
                          key={author}
                          className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-full bg-[#181d2b] border border-slate-700 text-xs"
                        >
                          <button
                            type="button"
                            onClick={() => handleAuthorClick(author)}
                            className="font-medium text-slate-200 hover:text-indigo-400"
                          >
                            {author}
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleFollow?.(author)}
                            title="Unfollow"
                            className="px-1.5 py-0.5 rounded-full text-[10px] text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">
                      You are not following anyone yet. Follow members below to
                      populate this feed:
                    </p>
                  )}

                  {suggestedAuthors.length > 0 && (
                    <div className="pt-2 border-t border-slate-800/80 flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] text-slate-500">
                        Suggested:
                      </span>
                      {suggestedAuthors.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => onToggleFollow?.(u.name)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#181d2b] hover:bg-indigo-600/20 border border-slate-800 hover:border-indigo-500/40 text-[11px] text-slate-300 hover:text-white transition-colors"
                        >
                          <UserPlus className="w-3 h-3 text-indigo-400" />
                          {u.name} ({u.tasteMatch}%)
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {tab === 'discussions' && (
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                {DISCUSSION_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setDiscussionTag(tag)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                      discussionTag === tag
                        ? 'bg-indigo-600 border-indigo-500 text-white'
                        : 'bg-[#131722] border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
              <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                <MessagesSquare className="w-3.5 h-3.5 text-indigo-400" />
                Active Threads
              </span>
            </div>
          )}

          {/* Composer: Switches between Review Mode and Start Discussion Mode */}
          {currentUser ? (
            <form
              onSubmit={handlePublishPost}
              className="p-4 rounded-2xl bg-[#131722] border border-slate-800/90 space-y-3"
            >
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {tab === 'discussions'
                    ? 'Start a discussion as '
                    : 'Posting review as '}
                  <span className="text-indigo-400">{currentUser.name}</span>
                </span>

                <div className="flex items-center gap-2">
                  {tab === 'discussions' && (
                    <select
                      value={selectedTag}
                      onChange={(e) => setSelectedTag(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#181d2b] border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="Theory">Theory</option>
                      <option value="Debate">Debate</option>
                      <option value="Recommendation">Recommendation</option>
                    </select>
                  )}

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
              </div>

              {tab === 'discussions' && (
                <input
                  type="text"
                  required
                  value={topicTitle}
                  onChange={(e) => setTopicTitle(e.target.value)}
                  placeholder="Discussion topic title (e.g. Ending explained or season predictions)..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#181d2b] border border-slate-700 text-sm font-semibold text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              )}

              <textarea
                rows={2}
                value={postText}
                onChange={(e) => setPostText(e.target.value)}
                placeholder={
                  tab === 'discussions'
                    ? 'Kick off the thread with your question or theory...'
                    : 'Write a quick review or recommendation for people with similar taste...'
                }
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
                  {tab === 'discussions' ? 'Start Thread' : 'Post'}
                </button>
              </div>
            </form>
          ) : (
            <div className="p-4 rounded-2xl bg-[#131722] border border-slate-800/90 flex items-center justify-between gap-4">
              <div className="text-xs text-slate-400">
                Sign in to share reviews, start discussion threads, and sync
                your Taste Match.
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

          {/* Feed Cards */}
          {visiblePosts.map((post) => {
            const linkedMedia = media.find((m) => m.id === post.mediaId);
            const isFollowing =
              Boolean(currentUser) && activeFollowing.includes(post.author);
            const spoilerVisible = Boolean(revealedSpoilers[post.id]);
            const isInLibrary =
              linkedMedia &&
              !linkedMedia.hidden &&
              linkedMedia.status !== 'recommended';
            const isOwnPost = currentUser && post.author === currentUser.name;
            const isDiscussionCard =
              tab === 'discussions' || post.kind === 'discussion';
            const participantCount =
              1 + new Set(post.replies.map((r) => r.author)).size;

            return (
              <article
                key={post.id}
                className={`p-5 rounded-2xl bg-[#131722] border space-y-4 ${
                  isDiscussionCard
                    ? 'border-indigo-500/25'
                    : 'border-slate-800/90'
                }`}
              >
                {/* Discussion Thread Banner */}
                {isDiscussionCard && (
                  <div className="space-y-2 pb-3 border-b border-slate-800/80">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-md border text-[11px] font-semibold ${
                          TAG_STYLES[post.tag] ||
                          'bg-indigo-500/15 border-indigo-500/30 text-indigo-300'
                        }`}
                      >
                        {post.tag || 'Discussion'}
                      </span>

                      <span className="text-xs text-slate-400">
                        {participantCount} participants • {post.replies.length}{' '}
                        {post.replies.length === 1 ? 'reply' : 'replies'}
                      </span>
                    </div>

                    <h2 className="text-base sm:text-lg font-bold text-white leading-snug">
                      {post.topicTitle || `Discussion: ${post.mediaTitle}`}
                    </h2>
                  </div>
                )}

                {/* Author Header + Taste Match Badge */}
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleAuthorClick(post.author)}
                    className="flex items-center gap-3 text-left group"
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-xs font-bold text-white shrink-0 group-hover:ring-2 group-hover:ring-indigo-400 transition-all">
                      {post.avatarInitials}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-white group-hover:text-indigo-400 transition-colors">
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
                  </button>

                  {!isOwnPost && (
                    <button
                      type="button"
                      onClick={() => onToggleFollow?.(post.author)}
                      title={
                        !currentUser
                          ? 'Sign in to follow users'
                          : isFollowing
                            ? 'Unfollow'
                            : 'Follow'
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        !currentUser
                          ? 'bg-[#181d2b]/70 border-slate-800 text-slate-400 hover:text-white hover:border-indigo-500/60'
                          : isFollowing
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
                          {currentUser ? 'Follow' : 'Sign in to Follow'}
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

                {/* Body Text */}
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
                          <button
                            type="button"
                            onClick={() => handleAuthorClick(rep.author)}
                            className="font-semibold text-slate-200 hover:text-indigo-400 transition-colors"
                          >
                            {rep.author}
                          </button>
                          <span className="text-slate-500">{rep.time}</span>
                        </div>
                        <p className="text-xs text-slate-300">{rep.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Reply Input */}
                {(isDiscussionCard || openReplyBox[post.id]) && (
                  <form
                    onSubmit={(e) => handleReplySubmit(e, post.id)}
                    className="flex items-center gap-2 pt-1"
                  >
                    <input
                      type="text"
                      value={replyDrafts[post.id] || ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [post.id]: e.target.value,
                        }))
                      }
                      placeholder={
                        currentUser
                          ? isDiscussionCard
                            ? 'Join the discussion...'
                            : 'Write a reply...'
                          : 'Sign in to reply...'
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
            <div className="p-10 text-center rounded-2xl border border-dashed border-slate-800 text-sm text-slate-500 space-y-3">
              <div>
                {tab === 'following'
                  ? !currentUser
                    ? 'Sign in to see posts from people you follow.'
                    : 'No posts from followed authors yet. Follow someone above to see their updates.'
                  : 'No posts match this filter yet.'}
              </div>
              {tab === 'for_you' && forYouFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setForYouFilter('all')}
                  className="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-xs font-semibold text-white"
                >
                  Show All Matches
                </button>
              )}
              {tab === 'discussions' && discussionTag !== 'All' && (
                <button
                  type="button"
                  onClick={() => setDiscussionTag('All')}
                  className="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-xs font-semibold text-white"
                >
                  Show All Topics
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Widget: Taste Twins */}
        <aside className="p-5 rounded-2xl bg-[#131722] border border-slate-800/90 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-white">Taste Twins</h2>
            <span className="text-[11px] text-slate-400 truncate">
              {currentUser
                ? `for ${currentUser.name.split(' ')[0]}`
                : 'guest preview'}
            </span>
          </div>

          <div className="space-y-2">
            {tasteProfile.twins.map((twin) => (
              <button
                key={twin.id}
                type="button"
                onClick={() => onOpenProfile?.(twin.userId)}
                className="w-full flex items-center gap-2.5 p-2 -mx-2 rounded-xl hover:bg-[#181d2b] text-left group transition-colors"
              >
                <div className="w-9 h-9 rounded-full bg-slate-800 group-hover:bg-indigo-600/25 flex items-center justify-center text-xs font-bold text-indigo-300 shrink-0 transition-colors">
                  {twin.initials}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white group-hover:text-indigo-400 truncate transition-colors">
                    {twin.name}
                  </div>
                  <div className="text-xs text-emerald-400 font-medium">
                    {twin.match}% {tasteProfile.isGuest ? 'Est. Match' : 'Match'}
                  </div>
                </div>
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-800/80 text-xs text-slate-400 space-y-1.5">
            <div className="font-semibold text-slate-300">
              {tasteProfile.isGuest
                ? 'Popular guest 10/10 picks:'
                : 'Both rated 10/10:'}
            </div>
            <ul className="space-y-1 text-slate-400 list-disc list-inside">
              {tasteProfile.sharedTens.map((title) => (
                <li key={title}>{title}</li>
              ))}
            </ul>
          </div>

          {tasteProfile.isGuest && (
            <button
              type="button"
              onClick={onOpenAuth}
              className="w-full py-2 px-3 rounded-xl bg-[#181d2b] hover:bg-indigo-600 border border-slate-700 hover:border-indigo-500 text-xs font-semibold text-slate-200 hover:text-white inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <LogIn className="w-3.5 h-3.5 text-indigo-400" />
              Sign in for personal Taste Match
            </button>
          )}
        </aside>
      </div>
    </div>
  );
}