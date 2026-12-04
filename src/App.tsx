import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Award,
  BookOpen,
  Calendar,
  Clock,
  FilePlus2,
  Gauge,
  History,
  Layers,
  LogOut,
  Play,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { ActivityDashboard } from './components/ActivityDashboard';
import { AuthScreen } from './components/AuthScreen';
import { ExamSimulator } from './components/ExamSimulator';
import { GauriWelcomeModal } from './components/GauriWelcomeModal';
import { PaperImporterModal } from './components/PaperImporterModal';
import { QuestionBankViewer } from './components/QuestionBankViewer';
import { ResultDashboard } from './components/ResultDashboard';
import { BUILTIN_TESTS } from './data/tests';
import { AuthUser, ExamResult, MockTest, QuestionResponseState, YearGroup } from './types';
import {
  getSavedSession,
  isGauriUser,
  recordExamAttemptEvent,
  saveSession,
} from './utils/auth';

function checkActivityUrl(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('view') === 'activity' || window.location.hash === '#activity';
}
import { computePaperDifficulty10, evaluateExam } from './utils/examAnalytics';
import { prepareTestForExam } from './utils/paperShuffle';

const STORAGE_CUSTOM_TESTS = 'bel_mech_custom_tests_v1';
const STORAGE_HISTORY = 'bel_mech_attempt_history_v1';
const STORAGE_CANDIDATE = 'bel_mech_candidate_name_v1';

const YEAR_TABS: ('All' | YearGroup)[] = [
  'All',
  '2025',
  '2024',
  '2023',
  '2020–2022',
  '2017–2019',
  '2014–2016',
  'Practice Sets',
];

function getUserHistoryKey(username: string): string {
  return `${STORAGE_HISTORY}_${username.trim().toLowerCase()}`;
}

function loadHistoryForUser(username: string | null): ExamResult[] {
  if (!username) return [];
  try {
    const perUser = localStorage.getItem(getUserHistoryKey(username));
    if (perUser) return JSON.parse(perUser);
    if (username.trim().toLowerCase() === 'gauri') {
      const legacy = localStorage.getItem(STORAGE_HISTORY);
      return legacy ? JSON.parse(legacy) : [];
    }
    return [];
  } catch {
    return [];
  }
}

type ViewMode =
  | { type: 'home' }
  | { type: 'exam'; test: MockTest; rawTest: MockTest }
  | { type: 'bank'; test: MockTest }
  | { type: 'result'; test: MockTest; result: ExamResult };

export function App() {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => getSavedSession());
  const [candidateName, setCandidateName] = useState<string>(() => {
    const savedSession = getSavedSession();
    if (savedSession) return savedSession.displayName;
    const saved = localStorage.getItem(STORAGE_CANDIDATE);
    return saved && saved !== 'BEL Aspirant' ? saved : 'Aspirant';
  });
  const [customTests, setCustomTests] = useState<MockTest[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CUSTOM_TESTS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [history, setHistory] = useState<ExamResult[]>(() => {
    const savedSession = getSavedSession();
    return loadHistoryForUser(savedSession?.username ?? null);
  });

  const [selectedYearTab, setSelectedYearTab] = useState<'All' | YearGroup>('All');
  const [shufflePracticeOptions, setShufflePracticeOptions] = useState<boolean>(true);
  const [showImporter, setShowImporter] = useState<boolean>(false);
  const [showWelcomeModal, setShowWelcomeModal] = useState<boolean>(() =>
    isGauriUser(getSavedSession())
  );
  const [isActivityView, setIsActivityView] = useState<boolean>(() => checkActivityUrl());
  const [view, setView] = useState<ViewMode>({ type: 'home' });

  useEffect(() => {
    const syncUrl = () => setIsActivityView(checkActivityUrl());
    window.addEventListener('popstate', syncUrl);
    window.addEventListener('hashchange', syncUrl);
    return () => {
      window.removeEventListener('popstate', syncUrl);
      window.removeEventListener('hashchange', syncUrl);
    };
  }, []);

  const openActivityView = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('view', 'activity');
    window.history.pushState({}, '', url.toString());
    setIsActivityView(true);
  };

  const closeActivityView = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('view');
    if (url.hash === '#activity') url.hash = '';
    window.history.pushState({}, '', url.toString());
    setIsActivityView(false);
  };

  useEffect(() => {
    localStorage.setItem(STORAGE_CANDIDATE, candidateName);
  }, [candidateName]);

  useEffect(() => {
    localStorage.setItem(STORAGE_CUSTOM_TESTS, JSON.stringify(customTests));
  }, [customTests]);

  useEffect(() => {
    if (!currentUser) return;
    localStorage.setItem(getUserHistoryKey(currentUser.username), JSON.stringify(history));
  }, [history, currentUser]);

  const allTests = useMemo(() => [...BUILTIN_TESTS, ...customTests], [customTests]);

  const yearCounts = useMemo(() => {
    const counts: Record<string, number> = { All: allTests.length };
    for (const tab of YEAR_TABS) {
      if (tab !== 'All') {
        counts[tab] = allTests.filter((t) => t.yearGroup === tab).length;
      }
    }
    return counts;
  }, [allTests]);

  const filteredTests = useMemo(
    () =>
      selectedYearTab === 'All'
        ? allTests
        : allTests.filter((t) => t.yearGroup === selectedYearTab),
    [allTests, selectedYearTab]
  );

  const handleAuthenticated = (user: AuthUser) => {
    saveSession(user);
    setCurrentUser(user);
    setCandidateName(user.displayName);
    setHistory(loadHistoryForUser(user.username));
    setShowWelcomeModal(isGauriUser(user));
    setView({ type: 'home' });
  };

  const handleLogout = () => {
    saveSession(null);
    setCurrentUser(null);
    setShowWelcomeModal(false);
    setView({ type: 'home' });
  };

  const startExam = (rawTest: MockTest) => {
    const shouldShuffle =
      rawTest.category !== 'Official PYQ' && shufflePracticeOptions;
    const prepared = prepareTestForExam(rawTest, shouldShuffle);
    setView({ type: 'exam', test: prepared, rawTest });
  };

  const handleSubmitExam = (
    test: MockTest,
    responses: Record<string, QuestionResponseState>,
    timeUsedSeconds: number
  ) => {
    const res = evaluateExam(test, responses, timeUsedSeconds);
    setHistory((prev) => [res, ...prev].slice(0, 25));
    if (currentUser) {
      recordExamAttemptEvent(
        currentUser,
        test.title,
        test.examYear,
        res.netScore,
        res.maxScore,
        res.accuracyPct
      );
    }
    setView({ type: 'result', test, result: res });
  };

  const handleImportTest = (newTest: MockTest) => {
    setCustomTests((prev) => [newTest, ...prev]);
  };

  const deleteCustomTest = (id: string) => {
    setCustomTests((prev) => prev.filter((t) => t.id !== id));
  };

  if (isActivityView) {
    return <ActivityDashboard onBackToPortal={closeActivityView} />;
  }

  if (!currentUser) {
    return <AuthScreen onAuthenticated={handleAuthenticated} />;
  }

  if (view.type === 'exam') {
    return (
      <ExamSimulator
        test={view.test}
        candidateName={candidateName}
        onSubmit={(responses, timeUsed) =>
          handleSubmitExam(view.test, responses, timeUsed)
        }
        onExit={() => setView({ type: 'home' })}
      />
    );
  }

  if (view.type === 'bank') {
    return (
      <QuestionBankViewer
        test={view.test}
        onBack={() => setView({ type: 'home' })}
        onStartExam={() => startExam(view.test)}
      />
    );
  }

  if (view.type === 'result') {
    return (
      <ResultDashboard
        test={view.test}
        result={view.result}
        onBackHome={() => setView({ type: 'home' })}
        onRetake={() => startExam(view.test)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Top Navbar */}
      <header className="bg-[#1c3d6e] text-white shadow-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white font-black text-[#1c3d6e] text-sm shadow">
              BEL
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight sm:text-xl">
                BEL Mechanical Engineering CBT Mock Simulator
              </h1>
              <p className="text-xs text-sky-200">
                Bharat Electronics Limited • Probationary Engineer (TCS iON 3-Section Pattern)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-sky-100">
              <UserCheck className="h-3.5 w-3.5 text-emerald-300" />
              <span>@{currentUser.username}</span>
            </div>

            <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 text-xs">
              <span className="text-sky-200">Candidate:</span>
              <input
                type="text"
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
                className="w-28 bg-transparent font-bold text-white placeholder-sky-300 focus:outline-none border-b border-white/30"
              />
            </div>

            <button
              onClick={() => setShowImporter(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold text-white shadow hover:bg-emerald-600"
            >
              <FilePlus2 className="h-4 w-4" />
              Push New Paper
            </button>

            <button
              onClick={openActivityView}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20"
              title="View sign-in activity & mock test progress"
            >
              <Activity className="h-3.5 w-3.5 text-sky-200" />
              Activity Log
            </button>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20"
              title="Sign out"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 space-y-8">
        {/* Exam Pattern & Controls Banner */}
        <section className="rounded-2xl border border-blue-200 bg-gradient-to-r from-white via-blue-50/40 to-indigo-50/60 p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-0.5 text-xs font-bold text-blue-900">
                <ShieldCheck className="h-3.5 w-3.5" />
                Exact BEL Probationary Engineer (Mechanical) CBT Pattern
              </div>
              <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                125 Questions • 120 Minutes • +1 / −0.25 Marking • Drift-Free Timer
              </h2>
              <p className="text-xs text-slate-600">
                Every mock features all 3 official sections: <strong>General Aptitude (12)</strong>,{' '}
                <strong>Reasoning (13)</strong>, and <strong>Mechanical Engineering (100)</strong>,
                plus instant 1–10 difficulty scoring, weak-topic detection, and downloadable
                short notes with 5 extra PYQ/Internet questions per weak topic.
              </p>
            </div>

            <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-3.5 text-xs">
              <label className="flex cursor-pointer items-center gap-2 font-semibold text-slate-800">
                <input
                  type="checkbox"
                  checked={shufflePracticeOptions}
                  onChange={(e) => setShufflePracticeOptions(e.target.checked)}
                  className="h-4 w-4 accent-blue-700"
                />
                Shuffle Options in Practice Sets
              </label>
              <span className="text-[11px] text-slate-500">
                Prevents option (a) bias during live mock attempts (Official 2023 PYQ stays exact).
              </span>
            </div>
          </div>
        </section>

        {/* Mock Tests Grid */}
        <section>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Layers className="h-5 w-5 text-blue-700" />
              BEL Mechanical Year-Wise PYQs (2014–2025) &amp; Mocks ({filteredTests.length})
            </h2>
            <span className="text-xs font-medium text-slate-500">
              {allTests.reduce((s, t) => s + t.questions.length, 0)} Total Questions Across{' '}
              {allTests.length} Papers
            </span>
          </div>

          <div className="mb-5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 mr-1">
              <Calendar className="h-4 w-4 text-blue-700" />
              Filter by Year:
            </span>
            {YEAR_TABS.map((tab) => {
              const count = yearCounts[tab] ?? 0;
              if (tab !== 'All' && count === 0) return null;
              const active = selectedYearTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setSelectedYearTab(tab)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'border-[#1c3d6e] bg-[#1c3d6e] text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                  }`}
                >
                  <span>{tab}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none ${
                      active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {filteredTests.map((t) => {
              const diff10 = computePaperDifficulty10(t);
              const badgeColor =
                t.category === 'Official PYQ'
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                  : t.category === 'Year-Wise PYQ Archive'
                    ? 'bg-indigo-100 text-indigo-800 border-indigo-200'
                    : t.category === 'Internet & YT Marathon'
                      ? 'bg-purple-100 text-purple-800 border-purple-200'
                      : t.category === 'Custom Upload'
                        ? 'bg-amber-100 text-amber-800 border-amber-200'
                        : 'bg-blue-100 text-blue-800 border-blue-200';

              return (
                <div
                  key={t.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badgeColor}`}
                        >
                          {t.category}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                          <Calendar className="h-3 w-3 text-blue-700" />
                          {t.examYear}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                          <Gauge className="h-3.5 w-3.5 text-amber-600" />
                          Difficulty: {diff10}/10
                        </span>
                        {t.category === 'Custom Upload' && (
                          <button
                            onClick={() => deleteCustomTest(t.id)}
                            className="text-slate-400 hover:text-rose-600"
                            title="Delete custom paper"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <h3 className="mt-3 text-base font-extrabold text-slate-900">{t.title}</h3>
                    <p className="mt-1 text-xs text-slate-500">{t.subtitle}</p>

                    <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold text-slate-700">
                      {t.sections.map((s) => (
                        <span
                          key={s.id}
                          className="rounded-md bg-slate-100 px-2 py-1 border border-slate-200"
                        >
                          {s.shortName}: {t.questions.filter((q) => q.section === s.id).length} Qs
                        </span>
                      ))}
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-1 text-amber-800 border border-amber-200">
                        <Clock className="h-3 w-3" />
                        {t.durationMinutes} min
                      </span>
                    </div>

                    <p className="mt-2.5 text-[11px] text-slate-400">{t.sourceInfo}</p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4">
                    <button
                      onClick={() => startExam(t)}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white shadow hover:bg-blue-800 sm:text-sm"
                    >
                      <Play className="h-4 w-4" />
                      Start Timed CBT Exam
                    </button>
                    <button
                      onClick={() => setView({ type: 'bank', test: t })}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 sm:text-sm"
                    >
                      <BookOpen className="h-4 w-4" />
                      Full Q&amp;A Bank
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Attempt History */}
        {history.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <History className="h-5 w-5 text-indigo-600" />
                Recent Mock Attempts ({history.length})
              </h2>
              <button
                onClick={() => setHistory([])}
                className="text-xs font-semibold text-rose-600 hover:underline"
              >
                Clear History
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b bg-slate-50 text-slate-600">
                    <th className="p-2.5">Test</th>
                    <th className="p-2.5 text-center">Difficulty</th>
                    <th className="p-2.5 text-center">Score</th>
                    <th className="p-2.5 text-center">Accuracy</th>
                    <th className="p-2.5 text-center">Weak Topics</th>
                    <th className="p-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((h, i) => {
                    const matchedTest = allTests.find((t) => t.id === h.testId);
                    return (
                      <tr key={i} className="border-b last:border-b-0">
                        <td className="p-2.5">
                          <div className="font-semibold text-slate-900">{h.testTitle}</div>
                          <div className="text-[11px] text-slate-400">
                            {new Date(h.submittedAt).toLocaleString()}
                          </div>
                        </td>
                        <td className="p-2.5 text-center font-bold text-amber-700">
                          {h.paperDifficulty10}/10
                        </td>
                        <td className="p-2.5 text-center font-bold text-blue-900">
                          {h.netScore}/{h.maxScore} ({h.percentage}%)
                        </td>
                        <td className="p-2.5 text-center font-semibold text-emerald-700">
                          {h.accuracyPct}%
                        </td>
                        <td className="p-2.5 text-center text-xs text-rose-700 font-semibold">
                          {h.weakTopics.length} topics
                        </td>
                        <td className="p-2.5 text-right">
                          {matchedTest && (
                            <button
                              onClick={() =>
                                setView({ type: 'result', test: matchedTest, result: h })
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                            >
                              <Award className="h-3.5 w-3.5" />
                              Open Report &amp; Notes
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Future Feed Info Banner */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-blue-700 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Feed Any Future PDF / Answer Key Straight Into This Website
                </h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  All tests are modularly stored in{' '}
                  <code className="rounded bg-slate-100 px-1 py-0.5 font-mono">
                    src/data/tests/
                  </code>
                  . Send new PDFs or answer keys anytime and they can be pushed straight into the
                  app—or click <strong>Push New Paper</strong> above to import JSON instantly.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {showImporter && (
        <PaperImporterModal
          onClose={() => setShowImporter(false)}
          onImportTest={handleImportTest}
        />
      )}

      {showWelcomeModal && isGauriUser(currentUser) && (
        <GauriWelcomeModal onClose={() => setShowWelcomeModal(false)} />
      )}
    </div>
  );
}

export default App;
