import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Download,
  LogIn,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { AccountActivitySummary, ActivityEvent, ActivityEventType } from '../types';
import {
  clearActivityLog,
  getAccountActivitySummaries,
  getActivityLog,
} from '../utils/auth';

interface Props {
  onBackToPortal: () => void;
}

function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

export const ActivityDashboard: React.FC<Props> = ({ onBackToPortal }) => {
  const [summaries, setSummaries] = useState<AccountActivitySummary[]>([]);
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [eventFilter, setEventFilter] = useState<'all' | ActivityEventType>('all');
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [acctList, logList] = await Promise.all([
        getAccountActivitySummaries(),
        Promise.resolve(getActivityLog()),
      ]);
      setSummaries(acctList);
      setEvents(logList);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((ev) => {
      if (eventFilter !== 'all' && ev.type !== eventFilter) return false;
      if (!q) return true;
      return (
        ev.username.toLowerCase().includes(q) ||
        ev.displayName.toLowerCase().includes(q) ||
        (ev.paperTitle ?? '').toLowerCase().includes(q)
      );
    });
  }, [events, searchQuery, eventFilter]);

  const stats = useMemo(() => {
    const signIns = events.filter((e) => e.type === 'login' || e.type === 'register').length;
    const totalAttempts = summaries.reduce((acc, s) => acc + s.attemptsCount, 0);
    const activeUsers = new Set(events.map((e) => e.username.toLowerCase())).size;
    return {
      accounts: summaries.length,
      signIns,
      totalAttempts,
      activeUsers,
    };
  }, [events, summaries]);

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      note: 'Non-sensitive session & mock test metadata only. Passwords are never exported.',
      accounts: summaries,
      events,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bel-mocks-activity-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearLog = () => {
    clearActivityLog();
    void loadData();
  };

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Header */}
      <header className="bg-[#1c3d6e] text-white shadow-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight sm:text-xl">
                BEL Mock Portal — Activity &amp; Progress Tracker
              </h1>
              <p className="text-xs text-sky-200">
                Usernames, Sign-In Timestamps &amp; Mock Test Progress (No Passwords Stored or Shown)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => void loadData()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
            <button
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-600"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>
            <button
              onClick={onBackToPortal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-[#1c3d6e] hover:bg-sky-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Exam Portal
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 space-y-6">
        {/* Privacy & Scope Notice */}
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 text-xs text-emerald-950 flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold">
              Privacy-Safe Activity Log (Static Browser Storage)
            </div>
            <p className="text-emerald-900">
              Only non-sensitive metadata (usernames, display names, timestamps, and mock test
              results) is tracked here—passwords are SHA-256 hashed and never displayed. Because
              GitHub Pages is static without a backend database, this view shows activity recorded
              in this browser.
            </p>
          </div>
        </div>

        {/* KPI Cards */}
        <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Accounts</span>
              <Users className="h-4 w-4 text-blue-600" />
            </div>
            <div className="mt-2 text-2xl font-black text-slate-900">{stats.accounts}</div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Recorded Sign-Ins</span>
              <LogIn className="h-4 w-4 text-indigo-600" />
            </div>
            <div className="mt-2 text-2xl font-black text-slate-900">{stats.signIns}</div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Mock Attempts</span>
              <Award className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="mt-2 text-2xl font-black text-slate-900">{stats.totalAttempts}</div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Active Usernames</span>
              <CheckCircle2 className="h-4 w-4 text-amber-600" />
            </div>
            <div className="mt-2 text-2xl font-black text-slate-900">{stats.activeUsers}</div>
          </div>
        </section>

        {/* Accounts & Mock Progress Table */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2 mb-4">
            <Users className="h-4 w-4 text-blue-700" />
            Accounts &amp; Mock Test Progress
          </h2>

          {loading ? (
            <p className="text-xs text-slate-500">Loading account summaries...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-3 py-2.5">Username</th>
                    <th className="px-3 py-2.5">Display Name</th>
                    <th className="px-3 py-2.5">Registered</th>
                    <th className="px-3 py-2.5">Sign-Ins</th>
                    <th className="px-3 py-2.5">Last Sign-In</th>
                    <th className="px-3 py-2.5">Tests Attempted</th>
                    <th className="px-3 py-2.5">Best Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {summaries.map((acct) => (
                    <tr key={acct.username} className="hover:bg-slate-50">
                      <td className="px-3 py-2.5 font-mono font-bold text-slate-900">
                        @{acct.username}
                      </td>
                      <td className="px-3 py-2.5 font-semibold text-slate-800">
                        {acct.displayName}
                      </td>
                      <td className="px-3 py-2.5 text-slate-500">
                        {formatDateTime(acct.createdAt)}
                      </td>
                      <td className="px-3 py-2.5 font-bold text-indigo-700">
                        {acct.signInCount}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        {formatDateTime(acct.lastSignInAt)}
                      </td>
                      <td className="px-3 py-2.5 font-bold text-slate-800">
                        {acct.attemptsCount}
                      </td>
                      <td className="px-3 py-2.5 font-bold text-emerald-700">
                        {acct.bestScore !== null ? `${acct.bestScore.toFixed(2)} / 125` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Event Log */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Clock className="h-4 w-4 text-blue-700" />
              Recent Sign-In &amp; Exam Activity ({filteredEvents.length})
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by username or paper..."
                  className="rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>

              <select
                value={eventFilter}
                onChange={(e) => setEventFilter(e.target.value as 'all' | ActivityEventType)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                <option value="all">All Events</option>
                <option value="login">Sign Ins</option>
                <option value="register">Registrations</option>
                <option value="exam_submitted">Mock Tests</option>
              </select>

              {events.length > 0 && (
                <button
                  onClick={handleClearLog}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear Log
                </button>
              )}
            </div>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
              No activity events recorded yet in this browser. Sign in, create an account, or
              submit a mock test to see entries appear here.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredEvents.map((ev) => {
                const badge =
                  ev.type === 'login'
                    ? {
                        label: 'Sign In',
                        cls: 'bg-blue-100 text-blue-800',
                        icon: <LogIn className="h-3 w-3" />,
                      }
                    : ev.type === 'register'
                      ? {
                          label: 'New Account',
                          cls: 'bg-purple-100 text-purple-800',
                          icon: <UserPlus className="h-3 w-3" />,
                        }
                      : {
                          label: 'Exam Completed',
                          cls: 'bg-emerald-100 text-emerald-800',
                          icon: <Award className="h-3 w-3" />,
                        };

                return (
                  <div
                    key={ev.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold ${badge.cls}`}
                      >
                        {badge.icon}
                        {badge.label}
                      </span>
                      <span className="font-mono font-bold text-slate-900">@{ev.username}</span>
                      <span className="text-slate-600">({ev.displayName})</span>
                      {ev.type === 'exam_submitted' && ev.paperTitle && (
                        <span className="text-slate-700 font-medium">
                          — {ev.paperTitle} ({ev.examYear}) •{' '}
                          <strong className="text-emerald-700">
                            {ev.netScore?.toFixed(2)} / {ev.maxMarks}
                          </strong>{' '}
                          ({ev.accuracyPct?.toFixed(1)}% acc)
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-500">
                      {formatDateTime(ev.timestamp)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
