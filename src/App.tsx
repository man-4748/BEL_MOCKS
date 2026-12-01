import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Clock,
  FilePlus2,
  Gauge,
  History,
  Layers,
  Play,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ExamSimulator } from './components/ExamSimulator';
import { GauriWelcomeModal } from './components/GauriWelcomeModal';
import { PaperImporterModal } from './components/PaperImporterModal';
import { QuestionBankViewer } from './components/QuestionBankViewer';
import { ResultDashboard } from './components/ResultDashboard';
import { BUILTIN_TESTS } from './data/tests';
import { ExamResult, MockTest, QuestionResponseState } from './types';
import { computePaperDifficulty10, evaluateExam } from './utils/examAnalytics';
import { prepareTestForExam } from './utils/paperShuffle';

const STORAGE_CUSTOM_TESTS = 'bel_mech_custom_tests_v1';
const STORAGE_HISTORY = 'bel_mech_attempt_history_v1';
const STORAGE_CANDIDATE = 'bel_mech_candidate_name_v1';

type ViewMode =
  | { type: 'home' }
  | { type: 'exam'; test: MockTest; rawTest: MockTest }
  | { type: 'bank'; test: MockTest }
  | { type: 'result'; test: MockTest; result: ExamResult };

export function App() {
  const [candidateName, setCandidateName] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_CANDIDATE);
    return saved && saved !== 'BEL Aspirant' ? saved : 'Gauri';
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
    try {
      const saved = localStorage.getItem(STORAGE_HISTORY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [shufflePracticeOptions, setShufflePracticeOptions] = useState<boolean>(true);
  const [showImporter, setShowImporter] = useState<boolean>(false);
  const [showWelcomeModal, setShowWelcomeModal] = useState<boolean>(true);
  const [view, setView] = useState<ViewMode>({ type: 'home' });

  useEffect(() => {
    localStorage.setItem(STORAGE_CANDIDATE, candidateName);
  }, [candidateName]);

  useEffect(() => {
    localStorage.setItem(STORAGE_CUSTOM_TESTS, JSON.stringify(customTests));
  }, [customTests]);

  useEffect(() => {
    localStorage.setItem(STORAGE_HISTORY, JSON.stringify(history));
  }, [history]);

  const allTests = useMemo(() => [...BUILTIN_TESTS, ...customTests], [customTests]);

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
    setView({ type: 'result', test, result: res });
  };

  const handleImportTest = (newTest: MockTest) => {
    setCustomTests((prev) => [newTest, ...prev]);
  };

  const deleteCustomTest = (id: string) => {
    setCustomTests((prev) => prev.filter((t) => t.id !== id));
  };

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

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 text-xs">
              <span className="text-sky-200">Candidate:</span>
              <input
                type="text"
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
                className="w-32 bg-transparent font-bold text-white placeholder-sky-300 focus:outline-none border-b border-white/30"
              />
            </div>

            <button
              onClick={() => setShowWelcomeModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-rose-500 to-amber-500 px-3 py-2 text-xs font-bold text-white shadow hover:opacity-95"
            >
              <Sparkles className="h-4 w-4" />
              Daily Boost
            </button>

            <button
              onClick={() => setShowImporter(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold text-white shadow hover:bg-emerald-600"
            >
              <FilePlus2 className="h-4 w-4" />
              Push New Paper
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
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Layers className="h-5 w-5 text-blue-700" />
              Available Full-Length Mock Papers &amp; PYQs ({allTests.length})
            </h2>
            <span className="text-xs font-medium text-slate-500">
              {allTests.reduce((s, t) => s + t.questions.length, 0)} Total Verified Questions
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {allTests.map((t) => {
              const diff10 = computePaperDifficulty10(t);
              const badgeColor =
                t.category === 'Official PYQ'
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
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
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badgeColor}`}
                      >
                        {t.category}
                      </span>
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

      {showWelcomeModal && (
        <GauriWelcomeModal onClose={() => setShowWelcomeModal(false)} />
      )}
    </div>
  );
}

export default App;
