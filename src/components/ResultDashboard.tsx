import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  FileDown,
  Flame,
  Gauge,
  ListChecks,
  Target,
  TrendingDown,
  XCircle,
  MinusCircle,
} from 'lucide-react';
import { TOPIC_NOTES } from '../data/topicNotes';
import { ExamResult, MockTest, SectionId, TopicId } from '../types';
import {
  buildWeakTopicsMarkdown,
  buildWeakTopicsPrintableHtml,
  getTargetTopicsForNotes,
  triggerFileDownload,
} from '../utils/notesDownload';

interface Props {
  test: MockTest;
  result: ExamResult;
  onBackHome: () => void;
  onRetake: () => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${s}s`;
}

export const ResultDashboard: React.FC<Props> = ({
  test,
  result,
  onBackHome,
  onRetake,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'notes' | 'review'>('overview');
  const [notesScope, setNotesScope] = useState<'weak' | 'all'>('weak');
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'correct' | 'skipped'>('all');
  const [reviewSection, setReviewSection] = useState<'all' | SectionId>('all');
  const [reviewTopic, setReviewTopic] = useState<'all' | TopicId>('all');
  const [extraQuizRevealed, setExtraQuizRevealed] = useState<Record<string, boolean>>({});
  const [extraQuizSelected, setExtraQuizSelected] = useState<Record<string, number>>({});

  const weakTopicIds = useMemo(() => getTargetTopicsForNotes(result), [result]);
  const allTopicIds = useMemo(() => result.topicStats.map((t) => t.topic), [result]);
  const displayedNoteTopics = notesScope === 'weak' ? weakTopicIds : allTopicIds;

  const filteredQuestions = useMemo(() => {
    return test.questions.filter((q) => {
      if (reviewSection !== 'all' && q.section !== reviewSection) return false;
      if (reviewTopic !== 'all' && q.topic !== reviewTopic) return false;
      const sel = result.responses[q.id]?.selectedOption ?? null;
      if (reviewFilter === 'correct') return sel === q.correctIndex;
      if (reviewFilter === 'wrong') return sel !== null && sel !== q.correctIndex;
      if (reviewFilter === 'skipped') return sel === null;
      return true;
    });
  }, [test.questions, result.responses, reviewFilter, reviewSection, reviewTopic]);

  const handleDownloadHtml = () => {
    const html = buildWeakTopicsPrintableHtml(result, displayedNoteTopics);
    triggerFileDownload(
      `BEL_Weak_Topics_Notes_${test.id}.html`,
      html,
      'text/html;charset=utf-8'
    );
  };

  const handleDownloadMarkdown = () => {
    const md = buildWeakTopicsMarkdown(result, displayedNoteTopics);
    triggerFileDownload(
      `BEL_Weak_Topics_Notes_${test.id}.md`,
      md,
      'text/markdown;charset=utf-8'
    );
  };

  const diffColor =
    result.paperDifficulty10 >= 7.5
      ? 'text-rose-600'
      : result.paperDifficulty10 >= 5.5
        ? 'text-amber-600'
        : 'text-emerald-600';

  const letters = ['(a)', '(b)', '(c)', '(d)'];

  return (
    <div className="min-h-screen bg-slate-100 pb-14">
      {/* Top Bar */}
      <header className="border-b border-slate-200 bg-[#1c3d6e] text-white shadow">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-sm font-semibold hover:bg-white/20"
            >
              <ArrowLeft className="h-4 w-4" />
              All Tests
            </button>
            <div>
              <h1 className="text-base font-bold sm:text-lg">
                Exam Performance &amp; Diagnostic Report
              </h1>
              <p className="text-xs text-sky-200">{result.testTitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleDownloadHtml}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold text-white shadow hover:bg-emerald-600 sm:text-sm"
            >
              <Download className="h-4 w-4" />
              Download Weak Topics Notes + 5 Qs (PDF/HTML)
            </button>
            <button
              onClick={handleDownloadMarkdown}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-3 py-2 text-xs font-semibold text-white hover:bg-sky-600 sm:text-sm"
            >
              <FileDown className="h-4 w-4" />
              .MD Notes
            </button>
            <button
              onClick={onRetake}
              className="rounded-lg border border-white/30 px-3 py-2 text-xs font-semibold hover:bg-white/10 sm:text-sm"
            >
              Retake Mock
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-7xl gap-2 px-4">
          {[
            { id: 'overview', label: 'Scorecard, Difficulty & Weak Topics' },
            {
              id: 'notes',
              label: `Weak Topic Short Notes & 5-Q Pack (${weakTopicIds.length})`,
            },
            {
              id: 'review',
              label: `Full Paper & Answer Solutions (${result.totalQuestions})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as 'overview' | 'notes' | 'review')}
              className={`border-b-2 px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
                activeTab === tab.id
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-sky-200 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-6">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Top KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {/* Score */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>NET SCORE</span>
                  <Award className="h-4 w-4 text-blue-700" />
                </div>
                <div className="mt-2 text-2xl font-black text-slate-900">
                  {result.netScore}{' '}
                  <span className="text-sm font-medium text-slate-400">/ {result.maxScore}</span>
                </div>
                <div className="mt-1 text-xs text-slate-600">
                  +{result.rawPositive} positive •{' '}
                  <span className="text-rose-600">−{result.negativePenalty} penalty</span>
                </div>
              </div>

              {/* Percentage */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>PERCENTAGE</span>
                  <Target className="h-4 w-4 text-indigo-600" />
                </div>
                <div className="mt-2 text-2xl font-black text-indigo-700">
                  {result.percentage}%
                </div>
                <div className="mt-1 text-xs text-slate-600">
                  Attempted {result.attempted} of {result.totalQuestions} Qs
                </div>
              </div>

              {/* Accuracy */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>ACCURACY</span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                </div>
                <div className="mt-2 text-2xl font-black text-emerald-700">
                  {result.accuracyPct}%
                </div>
                <div className="mt-1 text-xs text-slate-600">
                  <span className="text-emerald-700 font-semibold">{result.correct}✓</span> •{' '}
                  <span className="text-rose-600 font-semibold">{result.wrong}✗</span> •{' '}
                  <span className="text-slate-500">{result.skipped} skipped</span>
                </div>
              </div>

              {/* Paper Difficulty 1-10 */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>PAPER DIFFICULTY</span>
                  <Gauge className="h-4 w-4 text-amber-600" />
                </div>
                <div className={`mt-2 text-2xl font-black ${diffColor}`}>
                  {result.paperDifficulty10}{' '}
                  <span className="text-sm font-semibold text-slate-400">/ 10</span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-600"
                    style={{ width: `${result.paperDifficulty10 * 10}%` }}
                  />
                </div>
                <div className="mt-1 text-[11px] font-medium text-slate-500">
                  {test.difficultyLabel}
                </div>
              </div>

              {/* Time Taken */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>TIME TAKEN</span>
                  <Clock className="h-4 w-4 text-sky-600" />
                </div>
                <div className="mt-2 text-2xl font-black text-slate-900">
                  {formatDuration(result.timeUsedSeconds)}
                </div>
                <div className="mt-1 text-xs text-slate-600">
                  Limit: {test.durationMinutes} mins (
                  {result.attempted > 0
                    ? `${Math.round(result.timeUsedSeconds / result.attempted)}s / attempted Q`
                    : '—'}
                  )
                </div>
              </div>
            </div>

            {/* Section-wise & Difficulty Breakdown */}
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-base font-bold text-slate-900 mb-3">
                  Section-Wise Performance (All 3 BEL CBT Sections)
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b bg-slate-50 text-slate-600">
                        <th className="p-2.5">Section</th>
                        <th className="p-2.5 text-center">Qs</th>
                        <th className="p-2.5 text-center">Attempted</th>
                        <th className="p-2.5 text-center text-emerald-700">Correct</th>
                        <th className="p-2.5 text-center text-rose-700">Wrong</th>
                        <th className="p-2.5 text-center">Accuracy</th>
                        <th className="p-2.5 text-right">Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.sectionStats.map((sec) => (
                        <tr key={sec.id} className="border-b last:border-b-0">
                          <td className="p-2.5 font-semibold text-slate-900">{sec.name}</td>
                          <td className="p-2.5 text-center">{sec.total}</td>
                          <td className="p-2.5 text-center">{sec.attempted}</td>
                          <td className="p-2.5 text-center font-bold text-emerald-700">
                            {sec.correct}
                          </td>
                          <td className="p-2.5 text-center font-bold text-rose-600">
                            {sec.wrong}
                          </td>
                          <td className="p-2.5 text-center font-semibold">{sec.accuracyPct}%</td>
                          <td className="p-2.5 text-right font-bold text-blue-900">
                            {sec.score} / {sec.maxScore}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Difficulty Breakdown */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-base font-bold text-slate-900 mb-3">
                  Difficulty Tier Breakdown ({result.paperDifficulty10}/10)
                </h2>
                <div className="space-y-3">
                  {(['Easy', 'Moderate', 'Hard'] as const).map((tier) => {
                    const d = result.paperDifficultyBreakdown[tier];
                    const att = d.correct + d.wrong;
                    const acc = att > 0 ? Math.round((d.correct / att) * 100) : 0;
                    return (
                      <div key={tier} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span
                            className={
                              tier === 'Hard'
                                ? 'text-rose-700'
                                : tier === 'Moderate'
                                  ? 'text-amber-700'
                                  : 'text-emerald-700'
                            }
                          >
                            {tier} Questions ({d.total})
                          </span>
                          <span className="text-slate-700">
                            {d.correct}✓ / {d.wrong}✗ ({acc}% acc)
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            className={`h-full ${
                              tier === 'Hard'
                                ? 'bg-rose-500'
                                : tier === 'Moderate'
                                  ? 'bg-amber-500'
                                  : 'bg-emerald-500'
                            }`}
                            style={{ width: `${d.total > 0 ? (d.correct / d.total) * 100 : 0}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Weak Topics & Topics You Should Study */}
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Weak Topics Detector */}
              <div className="rounded-xl border border-rose-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <TrendingDown className="h-5 w-5 text-rose-600" />
                    <h2 className="text-base font-bold text-slate-900">
                      Identified Weak Topics ({result.weakTopics.length})
                    </h2>
                  </div>
                  <button
                    onClick={() => setActiveTab('notes')}
                    className="text-xs font-bold text-blue-700 hover:underline"
                  >
                    Open Short Notes &amp; 5-Q Pack →
                  </button>
                </div>

                {result.weakTopics.length === 0 ? (
                  <div className="rounded-lg bg-emerald-50 p-4 text-sm text-emerald-800">
                    Great performance! No critical weak topics flagged (≥ 75% accuracy across topics).
                    You can still download revision notes for your lowest-scoring topics.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {result.weakTopics.map((wt) => (
                      <div
                        key={wt.topic}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-slate-900">{wt.topic}</span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                wt.priority === 'Critical'
                                  ? 'bg-rose-100 text-rose-700'
                                  : wt.priority === 'High'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-sky-100 text-sky-700'
                              }`}
                            >
                              {wt.priority}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {wt.correct}✓, {wt.wrong}✗, {wt.skipped} skipped out of {wt.total} Qs
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold text-rose-700">
                            {wt.accuracyPct}% acc
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Score: {wt.score}/{wt.maxScore}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* List of Topics to Study */}
              <div className="rounded-xl border border-blue-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <ListChecks className="h-5 w-5 text-blue-700" />
                    <h2 className="text-base font-bold text-slate-900">
                      Recommended Study Plan (Topics to Study)
                    </h2>
                  </div>
                  <button
                    onClick={handleDownloadHtml}
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-800"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download Study Pack
                  </button>
                </div>

                <div className="space-y-3">
                  {result.studyPlanTopics.map((item, idx) => (
                    <div
                      key={item.topic}
                      className="rounded-lg border border-blue-100 bg-blue-50/50 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-blue-950">
                          {idx + 1}. {item.topic}
                        </span>
                        <span className="text-[11px] font-semibold text-blue-700">
                          {item.priority} Focus
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">{item.reason}</p>
                      {item.subtopics.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {item.subtopics.map((st) => (
                            <span
                              key={st}
                              className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 border border-slate-200"
                            >
                              {st}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Complete Topic-Wise Breakdown */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-slate-900 mb-3">
                Complete Subject &amp; Topic Accuracy Matrix
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {result.topicStats.map((t) => (
                  <div key={t.topic} className="rounded-lg border border-slate-200 p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900">{t.topic}</span>
                      <span
                        className={`text-xs font-bold ${
                          t.isWeak ? 'text-rose-600' : 'text-emerald-700'
                        }`}
                      >
                        {t.score}/{t.maxScore}
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className={`h-full ${
                          t.accuracyPct >= 70
                            ? 'bg-emerald-500'
                            : t.accuracyPct >= 50
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                        }`}
                        style={{ width: `${Math.max(4, t.accuracyPct)}%` }}
                      />
                    </div>
                    <div className="mt-1.5 flex justify-between text-[11px] text-slate-500">
                      <span>Accuracy: {t.accuracyPct}%</span>
                      <span>
                        {t.correct}✓ / {t.wrong}✗ / {t.skipped} skip
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: WEAK TOPICS SHORT NOTES + 5 EXTRA QUESTIONS */}
        {activeTab === 'notes' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Flame className="h-5 w-5 text-amber-500" />
                  Short Revision Notes &amp; 5 PYQ/Internet Questions per Weak Topic
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Includes key governing formulas, high-yield BEL exam traps, and 5 curated
                  questions per topic from BEL PYQs, Testbook &amp; YouTube marathon sessions.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-lg border border-slate-300 bg-slate-100 p-0.5 text-xs font-semibold">
                  <button
                    onClick={() => setNotesScope('weak')}
                    className={`rounded-md px-3 py-1.5 ${
                      notesScope === 'weak' ? 'bg-white text-blue-800 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Weak Topics ({weakTopicIds.length})
                  </button>
                  <button
                    onClick={() => setNotesScope('all')}
                    className={`rounded-md px-3 py-1.5 ${
                      notesScope === 'all' ? 'bg-white text-blue-800 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    All Topics ({allTopicIds.length})
                  </button>
                </div>

                <button
                  onClick={handleDownloadHtml}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <Download className="h-4 w-4" />
                  Download Printable Pack (.HTML/PDF)
                </button>
                <button
                  onClick={handleDownloadMarkdown}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-900"
                >
                  <FileDown className="h-4 w-4" />
                  Download .MD
                </button>
              </div>
            </div>

            {displayedNoteTopics.map((topic) => {
              const note = TOPIC_NOTES[topic];
              const stat = result.topicStats.find((t) => t.topic === topic);
              if (!note) return null;

              return (
                <div
                  key={topic}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{topic}</h3>
                      <p className="text-xs text-slate-600 mt-0.5">{note.summary}</p>
                    </div>
                    {stat && (
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          stat.isWeak
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {stat.priority} • {stat.accuracyPct}% Acc ({stat.score}/{stat.maxScore})
                      </span>
                    )}
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-lg border border-blue-100 bg-blue-50/50 p-4">
                      <h4 className="text-xs font-bold uppercase tracking-wide text-blue-900 mb-2">
                        Key Formulas &amp; Equations
                      </h4>
                      <ul className="space-y-1.5 text-xs text-slate-800 font-mono">
                        {note.keyFormulas.map((f, i) => (
                          <li key={i} className="leading-relaxed">
                            • {f}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-4">
                      <h4 className="text-xs font-bold uppercase tracking-wide text-amber-900 mb-2 flex items-center gap-1.5">
                        <AlertCircle className="h-3.5 w-3.5" />
                        High-Yield Traps &amp; Must-Revise Subtopics
                      </h4>
                      <ul className="space-y-1.5 text-xs text-slate-800">
                        {note.highYieldTraps.map((t, i) => (
                          <li key={i}>• {t}</li>
                        ))}
                      </ul>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {note.mustReviseSubtopics.map((s) => (
                          <span
                            key={s}
                            className="rounded bg-white px-2 py-0.5 text-[11px] font-semibold text-amber-900 border border-amber-200"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 5 Extra Practice Questions */}
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-blue-700" />
                      5 Targeted Practice Questions (BEL PYQs, YouTube &amp; PSU Banks)
                    </h4>
                    <div className="space-y-3">
                      {note.extraQuestions.map((eq, idx) => {
                        const key = `${topic}-${idx}`;
                        const picked = extraQuizSelected[key];
                        const revealed = extraQuizRevealed[key] || picked !== undefined;

                        return (
                          <div
                            key={key}
                            className="rounded-lg border border-slate-200 bg-slate-50/70 p-4"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                              <span className="text-xs font-bold text-blue-800">
                                Practice Q{idx + 1}
                              </span>
                              <span className="text-[11px] font-medium text-slate-500">
                                Source: {eq.source}
                              </span>
                            </div>
                            <p className="text-sm font-medium text-slate-900">{eq.q}</p>

                            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                              {eq.options.map((opt, oi) => {
                                const isRight = oi === eq.ans;
                                const isUserPick = picked === oi;
                                let cls =
                                  'border-slate-200 bg-white text-slate-700 hover:bg-slate-100';
                                if (revealed) {
                                  if (isRight) {
                                    cls =
                                      'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                                  } else if (isUserPick) {
                                    cls = 'border-rose-400 bg-rose-50 text-rose-900';
                                  }
                                }
                                return (
                                  <button
                                    key={oi}
                                    onClick={() =>
                                      setExtraQuizSelected((p) => ({ ...p, [key]: oi }))
                                    }
                                    className={`flex items-center gap-2 rounded-md border px-3 py-1.5 text-left text-xs transition ${cls}`}
                                  >
                                    <span className="font-bold">{letters[oi]}</span>
                                    <span className="flex-1">{opt}</span>
                                  </button>
                                );
                              })}
                            </div>

                            <div className="mt-2 flex items-center justify-between">
                              <button
                                onClick={() =>
                                  setExtraQuizRevealed((p) => ({ ...p, [key]: !p[key] }))
                                }
                                className="text-xs font-semibold text-blue-700 hover:underline"
                              >
                                {revealed ? 'Hide Answer' : 'Reveal Answer & Solution'}
                              </button>
                            </div>

                            {revealed && (
                              <div className="mt-2 rounded bg-blue-50 px-3 py-2 text-xs text-slate-700">
                                <span className="font-bold text-blue-900">
                                  Answer: {letters[eq.ans]} •{' '}
                                </span>
                                {eq.explanation}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 3: FULL QUESTION PAPER & SOLUTIONS */}
        {activeTab === 'review' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'all', label: `All (${result.totalQuestions})` },
                    { id: 'wrong', label: `Incorrect (${result.wrong})` },
                    { id: 'correct', label: `Correct (${result.correct})` },
                    { id: 'skipped', label: `Skipped (${result.skipped})` },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setReviewFilter(f.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                      reviewFilter === f.id
                        ? 'bg-blue-700 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={reviewSection}
                  onChange={(e) => setReviewSection(e.target.value as 'all' | SectionId)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                >
                  <option value="all">All Sections</option>
                  {test.sections.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <select
                  value={reviewTopic}
                  onChange={(e) => setReviewTopic(e.target.value as 'all' | TopicId)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                >
                  <option value="all">All Topics</option>
                  {allTopicIds.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredQuestions.map((q) => {
              const resp = result.responses[q.id];
              const picked = resp?.selectedOption ?? null;
              const isCorrect = picked === q.correctIndex;
              const isWrong = picked !== null && picked !== q.correctIndex;

              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-slate-800 px-2.5 py-0.5 text-xs font-bold text-white">
                        {q.section.toUpperCase()} • Q{q.questionNumber}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        {q.topic} ({q.subtopic})
                      </span>
                      {isCorrect && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" /> +{test.positiveMarks}
                        </span>
                      )}
                      {isWrong && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                          <XCircle className="h-3.5 w-3.5" /> −{test.negativeMarks}
                        </span>
                      )}
                      {picked === null && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                          <MinusCircle className="h-3.5 w-3.5" /> Unattempted (0)
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-400">
                      Time: {resp?.timeSpentSeconds ?? 0}s
                    </span>
                  </div>

                  <p className="whitespace-pre-line text-sm font-medium text-slate-900">{q.text}</p>

                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {q.options.map((opt, oi) => {
                      const right = oi === q.correctIndex;
                      const chosen = oi === picked;
                      let cls = 'border-slate-200 bg-slate-50 text-slate-700';
                      if (right) {
                        cls = 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-900';
                      } else if (chosen) {
                        cls = 'border-rose-400 bg-rose-50 font-semibold text-rose-900';
                      }

                      return (
                        <div
                          key={oi}
                          className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-sm ${cls}`}
                        >
                          <span className="font-bold">{letters[oi]}</span>
                          <span className="flex-1">{opt}</span>
                          {right && (
                            <span className="text-[11px] font-bold text-emerald-700">
                              ✓ Correct
                            </span>
                          )}
                          {chosen && !right && (
                            <span className="text-[11px] font-bold text-rose-700">Your Choice</span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-3 rounded-lg border border-blue-100 bg-blue-50/70 px-3.5 py-2.5 text-xs text-slate-700">
                    <span className="font-bold text-blue-900">Solution: </span>
                    {q.explanation}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
