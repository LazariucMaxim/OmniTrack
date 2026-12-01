import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Bell,
  Plus,
  Menu,
  RotateCcw,
  Play,
  LogOut,
  UserCog,
  LogIn,
  Sparkles,
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import MediaCard from './components/MediaCard';
import MediaDetail from './components/MediaDetail';
import AddMediaModal from './components/AddMediaModal';
import UnfinishedHub from './components/UnfinishedHub';
import CommunityView from './components/CommunityView';
import QuickStatsView from './components/QuickStatsView';
import PopularListsSection from './components/PopularListsSection';
import UserProfileView from './components/UserProfileView';
import AuthModal, { DEMO_ACCOUNTS } from './components/AuthModal';
import {
  buildCleanCatalogMedia,
  CATEGORIES,
  COMMUNITY_POSTS,
  getPresetLibraryForUser,
  INITIAL_MEDIA,
  INITIAL_SHELVES,
  isInPersonalLibrary,
  PUBLIC_USERS,
  STATUS_FILTERS,
} from './data/mockData';

const STORAGE_KEYS = {
  posts: 'omnitrack_posts_v2',
  user: 'omnitrack_user_v2',
  userStatePrefix: 'omnitrack_lib_v2_',
  followingByUser: 'omnitrack_following_by_user_v1',
};

const DEFAULT_FOLLOWING_BY_USER = {
  'usr-1': ['Alex Mercer'],
  'usr-2': ['Elena Rostova', 'Marcus Vance'],
  'usr-3': ['Alex Mercer', 'Sarah Chen'],
  'usr-4': ['Alex Mercer', 'Elena Rostova'],
  'usr-5': ['Marcus Vance'],
};

const SHELF_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#06b6d4'];

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function getInitialUserLibrary(user) {
  if (!user) {
    return { media: buildCleanCatalogMedia(), shelves: [] };
  }
  const saved = loadFromStorage(
    `${STORAGE_KEYS.userStatePrefix}${user.id}`,
    null,
  );
  if (saved && Array.isArray(saved.media) && Array.isArray(saved.shelves)) {
    return saved;
  }
  return getPresetLibraryForUser(user.id);
}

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
  const [currentUser, setCurrentUser] = useState(() =>
    loadFromStorage(STORAGE_KEYS.user, DEMO_ACCOUNTS[0]),
  );

  const initialLib = useMemo(() => getInitialUserLibrary(currentUser), []);
  const [media, setMedia] = useState(initialLib.media);
  const [shelves, setShelves] = useState(initialLib.shelves);
  const [posts, setPosts] = useState(() =>
    loadFromStorage(STORAGE_KEYS.posts, COMMUNITY_POSTS),
  );
  const [followingByUser, setFollowingByUser] = useState(() => {
    const saved = loadFromStorage(STORAGE_KEYS.followingByUser, null);
    return saved && typeof saved === 'object' ? saved : DEFAULT_FOLLOWING_BY_USER;
  });

  const followedAuthors = useMemo(() => {
    if (!currentUser?.id) return [];
    const list = followingByUser[currentUser.id];
    return Array.isArray(list) ? list : [];
  }, [followingByUser, currentUser]);

  const [activeView, setActiveView] = useState('all');
  const [previousView, setPreviousView] = useState('community');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [undoToast, setUndoToast] = useState(null);
  const [selectedMediaId, setSelectedMediaId] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [authPrompt, setAuthPrompt] = useState(null);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(currentUser));
    if (currentUser) {
      localStorage.setItem(
        `${STORAGE_KEYS.userStatePrefix}${currentUser.id}`,
        JSON.stringify({ media, shelves }),
      );
    }
  }, [currentUser, media, shelves]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.posts, JSON.stringify(posts));
  }, [posts]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.followingByUser,
      JSON.stringify(followingByUser),
    );
  }, [followingByUser]);

  useEffect(() => {
    if (!profileMenuOpen) return;
    const handleOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [profileMenuOpen]);

  const openAuthModal = (reason = '', onSuccess = null) => {
    setAuthPrompt({ reason, onSuccess });
  };

  const requireAuth = (
    reason = 'Sign in to manage your personal lists.',
    onSuccess = null,
  ) => {
    if (currentUser) return true;
    openAuthModal(reason, onSuccess);
    return false;
  };

  const handleOpenProfile = (userId) => {
    if (!userId) return;
    if (!activeView.startsWith('profile:')) {
      setPreviousView(activeView);
    }
    setSelectedMediaId(null);
    setActiveView(`profile:${userId}`);
  };

  const applyFollowToggleForUser = (userId, authorName) => {
    if (!userId || !authorName) return null;
    setFollowingByUser((prev) => {
      const base =
        prev && typeof prev === 'object' ? prev : DEFAULT_FOLLOWING_BY_USER;
      const currentList = Array.isArray(base[userId]) ? base[userId] : [];
      const alreadyFollowing = currentList.includes(authorName);
      const nextList = alreadyFollowing
        ? currentList.filter((a) => a !== authorName)
        : [...currentList, authorName];

      setUndoToast({
        message: alreadyFollowing
          ? `Unfollowed ${authorName}`
          : `Following ${authorName}`,
        snapshot: null,
      });

      return {
        ...base,
        [userId]: nextList,
      };
    });
    return null;
  };

  const handleToggleFollow = (authorName) => {
    if (!authorName) return;
    if (!currentUser) {
      openAuthModal(
        `Guests cannot follow users. Sign in to follow ${authorName}.`,
        ({ user }) => applyFollowToggleForUser(user.id, authorName),
      );
      return;
    }
    applyFollowToggleForUser(currentUser.id, authorName);
  };

  const handleResetDemo = () => {
    Object.keys(localStorage)
      .filter((k) => k.startsWith('omnitrack_'))
      .forEach((k) => localStorage.removeItem(k));

    const defaultUser = DEMO_ACCOUNTS[0];
    setCurrentUser(defaultUser);
    setMedia(INITIAL_MEDIA);
    setShelves(INITIAL_SHELVES);
    setPosts(COMMUNITY_POSTS);
    setFollowingByUser(DEFAULT_FOLLOWING_BY_USER);
    setSelectedMediaId(null);
    setActiveView('all');
    setStatusFilter('all');
  };

  const handleAuthenticate = (userObj) => {
    const nextLib = getInitialUserLibrary(userObj);
    let nextMedia = nextLib.media;
    let nextShelves = nextLib.shelves;

    if (authPrompt?.onSuccess) {
      const updated = authPrompt.onSuccess({
        user: userObj,
        media: nextMedia,
        shelves: nextShelves,
      });
      if (updated?.media) nextMedia = updated.media;
      if (updated?.shelves) nextShelves = updated.shelves;
    }

    setCurrentUser(userObj);
    setMedia(nextMedia);
    setShelves(nextShelves);
    setSelectedMediaId(null);
    if (activeView.startsWith('shelf:')) {
      setActiveView('all');
    }
    setStatusFilter('all');
    setAuthPrompt(null);
    setUndoToast({ message: `Signed in as ${userObj.name}`, snapshot: null });
  };

  const handleSignOut = () => {
    setCurrentUser(null);
    setMedia(buildCleanCatalogMedia());
    setShelves([]);
    if (activeView.startsWith('shelf:')) {
      setActiveView('all');
    }
    setStatusFilter('all');
    setProfileMenuOpen(false);
    setUndoToast({ message: 'Signed out', snapshot: null });
  };

  const selectedMedia = useMemo(
    () => media.find((m) => m.id === selectedMediaId) || null,
    [media, selectedMediaId],
  );

  const viewedProfile = useMemo(() => {
    if (!activeView.startsWith('profile:')) return null;
    const profileId = activeView.replace('profile:', '');
    const userMeta =
      (currentUser?.id === profileId ? currentUser : null) ||
      PUBLIC_USERS.find((u) => u.id === profileId) ||
      null;

    if (!userMeta) return null;

    if (currentUser?.id === profileId) {
      return {
        user: userMeta,
        media,
        shelves,
      };
    }

    const lib = getInitialUserLibrary(userMeta);
    return {
      user: userMeta,
      media: lib.media,
      shelves: lib.shelves,
    };
  }, [activeView, currentUser, media, shelves]);

  const handleCreateShelf = (name) => {
    if (!requireAuth('Sign in to create personal shelves.')) return;
    const color = SHELF_COLORS[shelves.length % SHELF_COLORS.length];
    setShelves((prev) => [...prev, { id: `shelf-${Date.now()}`, name, color }]);
  };

  const handleRenameShelf = (shelfId, nextName) => {
    if (!requireAuth('Sign in to rename shelves.')) return;
    setShelves((prev) =>
      prev.map((s) => (s.id === shelfId ? { ...s, name: nextName } : s)),
    );
  };

  const handleDeleteShelf = (shelfId) => {
    if (!requireAuth('Sign in to delete shelves.')) return;
    const deletedShelf = shelves.find((s) => s.id === shelfId);
    if (!deletedShelf) return;

    const affectedMediaIds = media
      .filter((item) => item.shelves.includes(shelfId))
      .map((item) => item.id);

    setShelves((prev) => prev.filter((s) => s.id !== shelfId));
    setMedia((prev) =>
      prev.map((item) =>
        item.shelves.includes(shelfId)
          ? { ...item, shelves: item.shelves.filter((id) => id !== shelfId) }
          : item,
      ),
    );

    if (activeView === `shelf:${shelfId}`) {
      setActiveView('all');
    }

    setUndoToast({
      message: `Deleted shelf "${deletedShelf.name}"`,
      onUndo: () => {
        setShelves((prev) => [...prev, deletedShelf]);
        setMedia((prev) =>
          prev.map((item) =>
            affectedMediaIds.includes(item.id) &&
            !item.shelves.includes(shelfId)
              ? { ...item, shelves: [...item.shelves, shelfId] }
              : item,
          ),
        );
      },
    });
  };

  const handleSaveListAsShelf = (list) => {
    if (
      !requireAuth(
        `Sign in to save "${list.title}" to My Shelves.`,
        ({ media: mList, shelves: sList }) => {
          const existing = sList.find(
            (s) => s.name.toLowerCase() === list.title.toLowerCase(),
          );
          if (existing) return { media: mList, shelves: sList };
          const newShelfId = `shelf-${Date.now()}`;
          const color =
            list.color || SHELF_COLORS[sList.length % SHELF_COLORS.length];
          return {
            shelves: [...sList, { id: newShelfId, name: list.title, color }],
            media: mList.map((item) =>
              list.mediaIds.includes(item.id)
                ? { ...item, shelves: [...item.shelves, newShelfId] }
                : item,
            ),
          };
        },
      )
    ) {
      return;
    }

    const existing = shelves.find(
      (s) => s.name.toLowerCase() === list.title.toLowerCase(),
    );
    if (existing) {
      setActiveView(`shelf:${existing.id}`);
      setStatusFilter('all');
      return;
    }

    const newShelfId = `shelf-${Date.now()}`;
    const color =
      list.color || SHELF_COLORS[shelves.length % SHELF_COLORS.length];
    setShelves((prev) => [
      ...prev,
      { id: newShelfId, name: list.title, color },
    ]);
    setMedia((prev) =>
      prev.map((item) =>
        list.mediaIds.includes(item.id) && !item.shelves.includes(newShelfId)
          ? { ...item, shelves: [...item.shelves, newShelfId] }
          : item,
      ),
    );
    setUndoToast({
      message: `Saved "${list.title}" to My Shelves`,
      snapshot: null,
    });
  };

  const handleComplete = (id) => {
    const target = media.find((m) => m.id === id);
    if (!target) return;
    if (
      !requireAuth(
        `Sign in to mark "${target.title}" as completed.`,
        ({ media: mList, shelves: sList }) => ({
          shelves: sList,
          media: mList.map((item) => {
            if (item.id !== id) return item;
            const nextCurrent = item.progress.total ?? item.progress.current;
            const se = computeSeasonEpisode(
              nextCurrent,
              item.progress.episodesPerSeason,
            );
            return {
              ...item,
              hidden: false,
              status: 'completed',
              progress: { ...item.progress, ...se, current: nextCurrent },
            };
          }),
        }),
      )
    ) {
      return;
    }
    if (target.status === 'completed') return;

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
          hidden: false,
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

  const handleChangeStatus = (id, nextStatus) => {
    const target = media.find((m) => m.id === id);
    const titleLabel = target ? `"${target.title}"` : 'this title';
    if (
      !requireAuth(
        `Sign in to add ${titleLabel} to your list.`,
        ({ media: mList, shelves: sList }) => ({
          shelves: sList,
          media: mList.map((item) =>
            item.id === id
              ? { ...item, hidden: false, status: nextStatus }
              : item,
          ),
        }),
      )
    ) {
      return;
    }

    setMedia((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, hidden: false, status: nextStatus } : item,
      ),
    );
    if (target) {
      setUndoToast({
        message: `Added "${target.title}" to ${nextStatus.replace('_', ' ')}`,
        snapshot: null,
      });
    }
  };

  const handleDropForever = (id) => {
    if (!requireAuth('Sign in to customize your catalog.')) return;
    const target = media.find((m) => m.id === id);
    if (!target) return;

    const snapshot = { ...target, progress: { ...target.progress } };
    setMedia((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'dropped', hidden: true } : item,
      ),
    );
    if (selectedMediaId === id) setSelectedMediaId(null);
    setUndoToast({ message: `Hidden "${target.title}" forever`, snapshot });
  };

  const handleUndo = () => {
    if (undoToast?.onUndo) {
      undoToast.onUndo();
      setUndoToast(null);
      return;
    }
    if (!undoToast?.snapshot) return;
    const restored = undoToast.snapshot;
    setMedia((prev) =>
      prev.map((item) => (item.id === restored.id ? restored : item)),
    );
    setUndoToast(null);
  };

  const handleToggleShelf = (mediaId, shelfId) => {
    if (!requireAuth('Sign in to organize titles into shelves.')) return;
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

  const handleSetProgress = (id, nextValue) => {
    if (!requireAuth('Sign in to track your progress.')) return;
    setMedia((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;

        if (item.progress.total === null) {
          return {
            ...item,
            status:
              nextValue > 0 &&
              (item.status === 'recommended' || item.status === 'planning')
                ? 'in_progress'
                : item.status,
            progress: { ...item.progress, current: nextValue },
          };
        }

        const clamped = Math.max(0, Math.min(item.progress.total, nextValue));
        const se = computeSeasonEpisode(
          clamped,
          item.progress.episodesPerSeason,
        );
        const finished = clamped >= item.progress.total;

        let nextStatus = item.status;
        if (finished) {
          nextStatus = 'completed';
        } else if (clamped === 0 && item.status === 'completed') {
          nextStatus = 'planning';
        } else if (
          clamped > 0 &&
          (item.status === 'completed' ||
            item.status === 'recommended' ||
            item.status === 'planning')
        ) {
          nextStatus = 'in_progress';
        }

        return {
          ...item,
          status: nextStatus,
          progress: { ...item.progress, ...se, current: clamped },
        };
      }),
    );
  };

  const handleIncrementProgress = (id) => {
    if (!requireAuth('Sign in to track your progress.')) return;
    const target = media.find((m) => m.id === id);
    if (!target) return;
    const step = target.category === 'movies' ? 15 : 1;
    handleSetProgress(id, target.progress.current + step);
  };

  const handleRate = (id, rating) => {
    if (!requireAuth('Sign in to rate titles.')) return;
    setMedia((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, userRating: rating } : item,
      ),
    );
  };

  const handleUpdatePauseReason = (id, reason) => {
    if (!requireAuth('Sign in to save pause notes.')) return;
    setMedia((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, pauseReason: reason } : item,
      ),
    );
  };

  const handleAddMedia = (newItem) => {
    if (!requireAuth('Sign in to add new media to your library.')) return;
    setMedia((prev) => [{ ...newItem, isCustom: true }, ...prev]);
  };

  const handleUpdateMedia = (updatedItem) => {
    if (!requireAuth('Sign in to edit media details.')) return;
    setMedia((prev) =>
      prev.map((item) => (item.id === updatedItem.id ? updatedItem : item)),
    );
    setUndoToast({ message: `Updated "${updatedItem.title}"`, snapshot: null });
  };

  const handleDeleteMedia = (id) => {
    if (!requireAuth('Sign in to delete media from your library.')) return;
    const targetIndex = media.findIndex((m) => m.id === id);
    if (targetIndex === -1) return;
    const removedItem = media[targetIndex];

    setMedia((prev) => prev.filter((item) => item.id !== id));
    if (selectedMediaId === id) setSelectedMediaId(null);

    setUndoToast({
      message: `Deleted "${removedItem.title}"`,
      onUndo: () => {
        setMedia((prev) => {
          if (prev.some((m) => m.id === removedItem.id)) return prev;
          const copy = [...prev];
          copy.splice(Math.min(targetIndex, copy.length), 0, removedItem);
          return copy;
        });
      },
    });
  };

  // Community Handlers
  const handleTogglePostLike = (postId) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
            ...p,
            likedByMe: !p.likedByMe,
            likes: p.likedByMe ? p.likes - 1 : p.likes + 1,
          }
          : p,
      ),
    );
  };

  const handleAddPostReply = (postId, text) => {
    if (!requireAuth('Sign in to reply in Community.')) return;
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
            ...p,
            replies: [
              ...p.replies,
              {
                id: `rep-${Date.now()}`,
                author: currentUser.name,
                time: 'Just now',
                text,
              },
            ],
          }
          : p,
      ),
    );
  };

  const handleCreatePost = (newPost) => {
    if (!requireAuth('Sign in to publish posts in Community.')) return;
    setPosts((prev) => [
      {
        id: `post-${Date.now()}`,
        author: currentUser.name,
        avatarInitials: currentUser.initials,
        tasteMatch: 100,
        createdAt: 'Just now',
        likes: 1,
        likedByMe: true,
        replies: [],
        ...newPost,
      },
      ...prev,
    ]);
  };

  const viewTitle = useMemo(() => {
    if (activeView === 'all')
      return currentUser ? 'My Library' : 'Explore Catalog';
    if (activeView.startsWith('cat:')) {
      const catId = activeView.replace('cat:', '');
      return CATEGORIES.find((c) => c.id === catId)?.label || 'Category';
    }
    if (activeView.startsWith('shelf:')) {
      const shelfId = activeView.replace('shelf:', '');
      return shelves.find((s) => s.id === shelfId)?.name || 'Shelf';
    }
    return 'Library';
  }, [activeView, shelves, currentUser]);

  const inProgressItems = useMemo(
    () => media.filter((m) => !m.hidden && m.status === 'in_progress'),
    [media],
  );

  const filteredMedia = useMemo(() => {
    return media.filter((item) => {
      if (item.hidden) return false;
      if (
        currentUser &&
        !activeView.startsWith('shelf:') &&
        !searchQuery.trim() &&
        !isInPersonalLibrary(item)
      ) {
        return false;
      }
      if (
        searchQuery &&
        !item.title.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      if (activeView.startsWith('cat:')) {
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
  }, [media, currentUser, activeView, statusFilter, searchQuery]);

  const recommendedItems = useMemo(() => {
    if (!currentUser) return [];
    return media.filter((item) => {
      if (item.hidden || item.status !== 'recommended') return false;
      if (activeView.startsWith('cat:')) {
        return item.category === activeView.replace('cat:', '');
      }
      return activeView === 'all';
    });
  }, [media, currentUser, activeView]);

  const hasActiveFilters = statusFilter !== 'all' || searchQuery.trim() !== '';

  return (
    <div className="min-h-screen bg-[#0b0d12] text-slate-100 flex items-start">
      <Sidebar
        activeView={activeView}
        onSelectView={(v) => {
          setActiveView(v);
          setStatusFilter('all');
          setSelectedMediaId(null);
        }}
        media={media}
        shelves={shelves}
        currentUser={currentUser}
        onOpenAuth={() =>
          openAuthModal('Sign in to access your personal shelves.')
        }
        onCreateShelf={handleCreateShelf}
        onRenameShelf={handleRenameShelf}
        onDeleteShelf={handleDeleteShelf}
        onResetDemo={handleResetDemo}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Search Header */}
        <header className="h-16 lg:h-20 lg:pt-2 px-4 lg:px-8 border-b border-slate-800/80 lg:border-b-0 bg-[#0b0d12]/85 backdrop-blur-md flex items-center justify-between gap-4 sticky top-0 z-20">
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
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (selectedMediaId) setSelectedMediaId(null);
                }}
                placeholder="Search movies, series, anime, books, games..."
                className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#151924] border border-slate-800 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60">
              <Bell className="w-5 h-5" />
            </button>

            {currentUser ? (
              <div ref={profileRef} className="relative">
                <button
                  onClick={() => setProfileMenuOpen((v) => !v)}
                  className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-full bg-[#151924] hover:bg-slate-800 border border-slate-800 transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-xs font-bold text-white">
                    {currentUser.initials}
                  </div>
                  <span className="hidden sm:inline text-xs font-semibold text-slate-200 max-w-[120px] truncate">
                    {currentUser.name}
                  </span>
                </button>

                {profileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-[#161b28] border border-slate-700/90 shadow-2xl p-2 z-30 text-xs">
                    <div className="px-3 py-2 border-b border-slate-800">
                      <div className="font-bold text-white truncate">
                        {currentUser.name}
                      </div>
                      <div className="text-slate-400 truncate mt-0.5">
                        {currentUser.email}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setProfileMenuOpen(false);
                        openAuthModal();
                      }}
                      className="w-full mt-1 px-3 py-2 rounded-lg text-left text-slate-200 hover:bg-slate-800 flex items-center gap-2 transition-colors"
                    >
                      <UserCog className="w-3.5 h-3.5 text-indigo-400" />
                      Switch Account
                    </button>

                    <button
                      onClick={handleSignOut}
                      className="w-full px-3 py-2 rounded-lg text-left text-rose-400 hover:bg-rose-500/15 flex items-center gap-2 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => openAuthModal()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign In
              </button>
            )}
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto space-y-8">
          {selectedMedia ? (
            <MediaDetail
              item={selectedMedia}
              allMedia={media}
              shelves={shelves}
              onBack={() => setSelectedMediaId(null)}
              onSelectMedia={(id) => setSelectedMediaId(id)}
              onChangeStatus={handleChangeStatus}
              onComplete={handleComplete}
              onSetProgress={handleSetProgress}
              onRate={handleRate}
              onToggleShelf={handleToggleShelf}
              onUpdatePauseReason={handleUpdatePauseReason}
              onUpdateMedia={handleUpdateMedia}
              onDeleteMedia={handleDeleteMedia}
            />
          ) : viewedProfile ? (
            <UserProfileView
              profileUser={viewedProfile.user}
              profileMedia={viewedProfile.media}
              profileShelves={viewedProfile.shelves}
              posts={posts}
              currentUser={currentUser}
              myShelves={shelves}
              isFollowing={
                Boolean(currentUser) &&
                followedAuthors.includes(viewedProfile.user.name)
              }
              onToggleFollow={handleToggleFollow}
              onBack={() => setActiveView(previousView || 'community')}
              onCloneShelf={handleSaveListAsShelf}
              onQuickAddMedia={(id) => handleChangeStatus(id, 'planning')}
              onOpenDetail={(id) => setSelectedMediaId(id)}
            />
          ) : activeView === 'unfinished' ? (
            <UnfinishedHub
              media={media}
              onChangeStatus={handleChangeStatus}
              onComplete={handleComplete}
              onIncrementProgress={handleIncrementProgress}
              onUpdatePauseReason={handleUpdatePauseReason}
              onOpenDetail={(id) => setSelectedMediaId(id)}
            />
          ) : activeView === 'community' ? (
            <CommunityView
              posts={posts}
              media={media}
              currentUser={currentUser}
              followedAuthors={followedAuthors}
              onToggleFollow={handleToggleFollow}
              onOpenAuth={() =>
                openAuthModal('Sign in to post and reply in Community.')
              }
              onToggleLike={handleTogglePostLike}
              onAddReply={handleAddPostReply}
              onCreatePost={handleCreatePost}
              onQuickPlanMedia={(id) => handleChangeStatus(id, 'planning')}
              onOpenDetail={(id) => setSelectedMediaId(id)}
              onOpenProfile={handleOpenProfile}
            />
          ) : activeView === 'stats' ? (
            <QuickStatsView
              media={media}
              onOpenDetail={(id) => setSelectedMediaId(id)}
            />
          ) : (
            <>
              {/* Library / Category / Shelf View */}
              <div>
                <div className="flex items-center justify-between gap-4">
                  <h1 className="text-2xl font-bold text-white">{viewTitle}</h1>
                  <button
                    onClick={() => {
                      if (
                        requireAuth(
                          'Sign in to add new media to your library.',
                          () => {
                            setIsAddModalOpen(true);
                            return null;
                          },
                        )
                      ) {
                        setIsAddModalOpen(true);
                      }
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Add Media
                  </button>
                </div>

                {currentUser && (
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
                )}
              </div>

              {/* Popular Lists in Category Views */}
              {activeView.startsWith('cat:') && !searchQuery && (
                <PopularListsSection
                  category={activeView.replace('cat:', '')}
                  media={media}
                  shelves={shelves}
                  onSaveListAsShelf={handleSaveListAsShelf}
                  onOpenDetail={(id) => setSelectedMediaId(id)}
                  onOpenProfile={handleOpenProfile}
                />
              )}

              {/* Continue Progress Strip */}
              {currentUser &&
                activeView === 'all' &&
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
                            onClick={() => setSelectedMediaId(item.id)}
                            className="p-3 rounded-xl bg-[#131722] hover:bg-[#171c29] border border-slate-800/90 flex items-center gap-3 cursor-pointer transition-colors"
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
                              onClick={(e) => {
                                e.stopPropagation();
                                handleIncrementProgress(item.id);
                              }}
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
                      isGuest={!currentUser}
                      onComplete={handleComplete}
                      onChangeStatus={handleChangeStatus}
                      onDropForever={handleDropForever}
                      onToggleShelf={handleToggleShelf}
                      onIncrementProgress={handleIncrementProgress}
                      onUpdatePauseReason={handleUpdatePauseReason}
                      onOpenDetail={(mediaItem) =>
                        setSelectedMediaId(mediaItem.id)
                      }
                    />
                  ))}
                </div>

                {filteredMedia.length === 0 && (
                  <div className="py-16 px-4 text-center border border-dashed border-slate-800 rounded-2xl space-y-3">
                    <div className="text-slate-400 text-sm">
                      {hasActiveFilters
                        ? 'No items match the current search or status filter.'
                        : activeView === 'all'
                          ? 'Your library is empty yet. Add titles from Recommended below or click Add Media.'
                          : 'This shelf is currently empty.'}
                    </div>
                    {hasActiveFilters ? (
                      <button
                        type="button"
                        onClick={() => {
                          setStatusFilter('all');
                          setSearchQuery('');
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset Filters
                      </button>
                    ) : (
                      activeView !== 'all' && (
                        <button
                          type="button"
                          onClick={() => setActiveView('all')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#151924] hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors"
                        >
                          Back to All Library
                        </button>
                      )
                    )}
                  </div>
                )}
              </section>

              {/* Recommendations Section */}
              {currentUser &&
                statusFilter === 'all' &&
                !searchQuery.trim() &&
                recommendedItems.length > 0 && (
                  <section className="pt-6 border-t border-slate-800/80 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-400" />
                        <h2 className="text-lg font-bold text-white">
                          {activeView.startsWith('cat:')
                            ? `Recommended in ${viewTitle}`
                            : 'Recommended for You'}
                        </h2>
                      </div>
                      <span className="text-xs text-slate-500">
                        {recommendedItems.length}{' '}
                        {recommendedItems.length === 1 ? 'title' : 'titles'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
                      {recommendedItems.map((item) => (
                        <MediaCard
                          key={item.id}
                          item={item}
                          shelves={shelves}
                          isGuest={false}
                          onComplete={handleComplete}
                          onChangeStatus={handleChangeStatus}
                          onDropForever={handleDropForever}
                          onToggleShelf={handleToggleShelf}
                          onIncrementProgress={handleIncrementProgress}
                          onUpdatePauseReason={handleUpdatePauseReason}
                          onOpenDetail={(mediaItem) =>
                            setSelectedMediaId(mediaItem.id)
                          }
                        />
                      ))}
                    </div>
                  </section>
                )}
            </>
          )}
        </main>
      </div>

      {/* Add Media Modal */}
      <AddMediaModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        shelves={shelves}
        onAdd={handleAddMedia}
      />

      {/* Auth Modal */}
      <AuthModal
        isOpen={Boolean(authPrompt)}
        onClose={() => setAuthPrompt(null)}
        currentUser={currentUser}
        reason={authPrompt?.reason}
        onAuthenticate={handleAuthenticate}
      />

      {/* Undo Toast Notification */}
      {undoToast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-[#181e2c] border border-slate-700 shadow-2xl text-sm">
          <span className="text-slate-200">{undoToast.message}</span>
          {(undoToast.snapshot || undoToast.onUndo) && (
            <button
              onClick={handleUndo}
              className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Undo
            </button>
          )}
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