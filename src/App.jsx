import { useMemo, useState } from 'react';
import { Search, Bell, Plus, Menu } from 'lucide-react';
import Sidebar from './components/Sidebar';
import { CATEGORIES, INITIAL_MEDIA, INITIAL_SHELVES } from './data/mockData';

const SHELF_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#06b6d4'];

export default function App() {
  const [media] = useState(INITIAL_MEDIA);
  const [shelves, setShelves] = useState(INITIAL_SHELVES);
  const [activeView, setActiveView] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleCreateShelf = (name) => {
    const color = SHELF_COLORS[shelves.length % SHELF_COLORS.length];
    setShelves((prev) => [...prev, { id: `shelf-${Date.now()}`, name, color }]);
  };

  const viewTitle = useMemo(() => {
    if (activeView === 'all') return 'All Library';
    if (activeView === 'stats') return 'Quick Stats';
    if (activeView === 'unfinished') return 'Unfinished Hub';
    if (activeView === 'community') return 'Community';
    if (activeView.startsWith('cat:')) {
      const catId = activeView.replace('cat:', '');
      return CATEGORIES.find((c) => c.id === catId)?.label || 'Category';
    }
    if (activeView.startsWith('shelf:')) {
      const shelfId = activeView.replace('shelf:', '');
      return shelves.find((s) => s.id === shelfId)?.name || 'Shelf';
    }
    return 'All Library';
  }, [activeView, shelves]);

  const filteredMedia = useMemo(() => {
    return media.filter((item) => {
      if (item.hidden) return false;
      if (
        searchQuery &&
        !item.title.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      if (activeView === 'unfinished') {
        return item.status === 'in_progress' || item.status === 'on_hold';
      }
      if (activeView.startsWith('cat:')) {
        return item.category === activeView.replace('cat:', '');
      }
      if (activeView.startsWith('shelf:')) {
        return item.shelves.includes(activeView.replace('shelf:', ''));
      }
      return true;
    });
  }, [media, activeView, searchQuery]);

  return (
    <div className="min-h-screen bg-[#0b0d12] text-slate-100 flex">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        media={media}
        shelves={shelves}
        onCreateShelf={handleCreateShelf}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 px-4 lg:px-8 border-b border-slate-800/80 bg-[#0b0d12]/90 backdrop-blur flex items-center justify-between gap-4 sticky top-0 z-20">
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
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search movies, series, anime, books, games..."
                className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#151924] border border-slate-800 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60">
              <Bell className="w-5 h-5" />
            </button>
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-xs font-bold">
              ML
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-white">{viewTitle}</h1>
              <p className="text-sm text-slate-400 mt-0.5">
                Showing {filteredMedia.length}{' '}
                {filteredMedia.length === 1 ? 'item' : 'items'}
              </p>
            </div>

            <button className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white transition-colors">
              <Plus className="w-4 h-4" />
              Add Media
            </button>
          </div>

          {/* Temporary preview list before building MediaCard in Step 4 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredMedia.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl bg-[#131722] border border-slate-800/80 flex items-center gap-3.5"
              >
                <img
                  src={item.poster}
                  alt={item.title}
                  className="w-12 h-16 rounded-lg object-cover shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-semibold text-white truncate">
                    {item.title}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5 capitalize">
                    {item.category} • {item.status.replace('_', ' ')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
