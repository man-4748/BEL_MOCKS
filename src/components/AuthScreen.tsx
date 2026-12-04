import React, { useState } from 'react';
import { Eye, EyeOff, Lock, LogIn, ShieldCheck, User, UserPlus } from 'lucide-react';
import { AuthUser } from '../types';
import { loginWithCredentials, registerAccount } from '../utils/auth';

interface Props {
  onAuthenticated: (user: AuthUser) => void;
}

export const AuthScreen: React.FC<Props> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await loginWithCredentials(username, password)
          : await registerAccount(username, displayName, password);

      if (!res.ok) {
        setError(res.error);
      } else {
        onAuthenticated(res.user);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f2547] via-[#1c3d6e] to-[#0f172a] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white shadow-2xl overflow-hidden border border-white/20">
        {/* Header */}
        <div className="bg-[#1c3d6e] px-6 py-6 text-white text-center border-b border-blue-900">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white font-black text-[#1c3d6e] text-base shadow">
            BEL
          </div>
          <h1 className="mt-3 text-xl font-extrabold tracking-tight">
            BEL Mechanical CBT Portal
          </h1>
          <p className="mt-1 text-xs text-sky-200">
            Probationary Engineer • 2014–2025 Year-Wise PYQs &amp; Timed Mocks
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`py-3 transition ${
              mode === 'login'
                ? 'border-b-2 border-blue-700 bg-white text-blue-800'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`py-3 transition ${
              mode === 'register'
                ? 'border-b-2 border-blue-700 bg-white text-blue-800'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Username</label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username (e.g. gauri)"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Full Name (shown on CBT hall ticket)
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Gauri Sharma"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-9 pr-10 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 py-2.5 text-sm font-bold text-white shadow hover:bg-blue-800 disabled:opacity-60"
          >
            {mode === 'login' ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In to Exam Portal' : 'Register & Enter'}
          </button>

          <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-[11px] text-slate-600 space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-blue-900">
              <ShieldCheck className="h-3.5 w-3.5" />
              Quick Access Accounts
            </div>
            <div>
              • Username: <code className="font-bold text-slate-800">gauri</code> | Password:{' '}
              <code className="font-bold text-slate-800">gauri123</code>
            </div>
            <div>
              • Username: <code className="font-bold text-slate-800">aspirant</code> | Password:{' '}
              <code className="font-bold text-slate-800">bel2026</code>
            </div>
            <div className="text-[10px] text-slate-500 pt-0.5">
              Or switch to <strong>Create Account</strong> to register any custom username.
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
