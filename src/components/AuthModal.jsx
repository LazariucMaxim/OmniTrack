import { useState } from 'react';
import { X, Mail, Lock, User, Sparkles } from 'lucide-react';

export const DEMO_ACCOUNTS = [
  {
    id: 'usr-1',
    name: 'Maxim Lazariuc',
    handle: '@mlazariuc',
    email: 'maxim@omnitrack.app',
    initials: 'ML',
    bio: 'Sci-Fi & RPG completionist',
  },
  {
    id: 'usr-2',
    name: 'Alex Mercer',
    handle: '@amercer',
    email: 'alex@omnitrack.app',
    initials: 'AM',
    bio: '92% Taste Match • Cinema & Hard Sci-Fi',
  },
  {
    id: 'usr-3',
    name: 'Elena Rostova',
    handle: '@erostova',
    email: 'elena@omnitrack.app',
    initials: 'ER',
    bio: 'Neo-noir movies & anime curator',
  },
];

function getInitials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export default function AuthModal({
  isOpen,
  onClose,
  currentUser,
  onAuthenticate,
  reason,
}) {
  const [mode, setMode] = useState('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('maxim@omnitrack.app');
  const [password, setPassword] = useState('••••••••');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    if (mode === 'signup') {
      const cleanName = name.trim();
      if (!cleanName) {
        setError('Please enter your display name.');
        return;
      }
      const userObj = {
        id: `usr-${Date.now()}`,
        name: cleanName,
        handle: `@${cleanName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'user'}`,
        email: cleanEmail,
        initials: getInitials(cleanName),
        bio: 'New OmniTrack member',
      };
      onAuthenticate(userObj);
      onClose();
      return;
    }

    const matchedDemo = DEMO_ACCOUNTS.find(
      (acc) => acc.email.toLowerCase() === cleanEmail,
    );
    if (matchedDemo) {
      onAuthenticate(matchedDemo);
    } else {
      const fallbackName = cleanEmail.split('@')[0];
      onAuthenticate({
        id: `usr-${Date.now()}`,
        name: fallbackName,
        handle: `@${fallbackName}`,
        email: cleanEmail,
        initials: getInitials(fallbackName),
        bio: 'OmniTrack member',
      });
    }
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-[#131722] border border-slate-800 p-6 shadow-2xl space-y-5"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white">
              O
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                {mode === 'signin'
                  ? 'Sign in to OmniTrack'
                  : 'Create your account'}
              </h2>
              <p className="text-xs text-slate-400">
                Sync your shelves, progress and Taste Match profile
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Context Notice when triggered by a gated action */}
        {reason && (
          <div className="px-3.5 py-2.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-xs text-indigo-200 flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span>{reason}</span>
          </div>
        )}

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 p-1 rounded-xl bg-[#181d2b] border border-slate-800 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError('');
            }}
            className={`py-2 rounded-lg transition-colors ${
              mode === 'signin'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
            }}
            className={`py-2 rounded-lg transition-colors ${
              mode === 'signup'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Display Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex Mercer"
                  className="w-full pl-9 pr-3.5 py-2 rounded-lg bg-[#181d2b] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-9 pr-3.5 py-2 rounded-lg bg-[#181d2b] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3.5 py-2 rounded-lg bg-[#181d2b] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition-colors"
          >
            {mode === 'signin' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        {/* 1-Click Demo Account Switcher */}
        <div className="pt-3 border-t border-slate-800 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Quick Demo Profiles
          </div>
          <div className="space-y-1.5">
            {DEMO_ACCOUNTS.map((acc) => {
              const isCurrent = currentUser?.id === acc.id;
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => {
                    onAuthenticate(acc);
                    onClose();
                  }}
                  className={`w-full p-2 rounded-xl border flex items-center justify-between text-left transition-colors ${
                    isCurrent
                      ? 'bg-indigo-600/15 border-indigo-500/50'
                      : 'bg-[#181d2b] hover:bg-slate-800 border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
                      {acc.initials}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">
                        {acc.name}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {acc.bio}
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-indigo-400 shrink-0 ml-2">
                    {isCurrent ? 'Active' : 'Use'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
