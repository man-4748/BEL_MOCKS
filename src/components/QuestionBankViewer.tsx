import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Search,
  BookOpen,
  Play,
} from 'lucide-react';
import { MockTest, SectionId, TopicId } from '../types';

interface Props {
  test: MockTest;
  onBack: () => void;
  onStartExam: () => void;
}

export const QuestionBankViewer: React.FC<Props> = ({ test, onBack, onStartExam }) => {
  const [sectionFilter, setSectionFilter] = useState<'all' | SectionId>('all');
  const [topicFilter, setTopicFilter] = useState<'all' | TopicId>('all');
  const [search, setSearch] = useState('');
  const [showAnswers, setShowAnswers] = useState(true);

  const topics = useMemo(() => {
    const set = new Set<TopicId>();
    test.questions.forEach((q) => set.add(q.topic));
    return Array.from(set);
  }, [test]);

  const filtered = useMemo(() => {
    const qLower = search.trim().toLowerCase();
    return test.questions.filter((q) => {
      if (sectionFilter !== 'all' && q.section !== sectionFilter) return false;
      if (topicFilter !== 'all' && q.topic !== topicFilter) return false;
      if (!qLower) return true;
      return (
        q.text.toLowerCase().includes(qLower) ||
        q.subtopic.toLowerCase().includes(qLower) ||
        q.options.some((o) => o.toLowerCase().includes(qLower))
      );
    });
  }, [test.questions, sectionFilter, topicFilter, search]);

  const letters = ['(a)', '(b)', '(c)', '(d)'];

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            <div>
              <h1 className="text-base font-bold text-slate-900 sm:text-lg">{test.title}</h1>
              <p className="text-xs text-slate-500">
                Full Question &amp; Answer Bank • {test.questions.length} Questions • Difficulty{' '}
                {test.difficultyScore10}/10
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAnswers((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-100"
            >
              {showAnswers ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showAnswers ? 'Hide Answers' : 'Show All Answers'}
            </button>
            <button
              onClick={onStartExam}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-1.5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              <Play className="h-4 w-4" />
              Take Timed Mock
            </button>
          </div>
        </div>

        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 border-t border-slate-100 px-4 py-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search question, formula, or subtopic..."
              className="w-full rounded-lg border border-slate-300 bg-slate-50 py-1.5 pl-9 pr-3 text-sm focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value as 'all' | SectionId)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700"
          >
            <option value="all">All 3 Sections ({test.questions.length})</option>
            {test.sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({test.questions.filter((q) => q.section === s.id).length})
              </option>
            ))}
          </select>

          <select
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value as 'all' | TopicId)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700"
          >
            <option value="all">All Topics</option>
            {topics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <span className="text-xs font-semibold text-slate-500">
            Showing {filtered.length} / {test.questions.length}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-4 px-4 py-6">
        {filtered.map((q) => (
          <div
            key={q.id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-blue-900 px-2.5 py-0.5 text-xs font-bold text-white">
                  {q.section.toUpperCase()} • Q{q.questionNumber}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  {q.topic} — {q.subtopic}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    q.difficulty === 'Hard'
                      ? 'bg-rose-100 text-rose-700'
                      : q.difficulty === 'Moderate'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {q.difficulty}
                </span>
              </div>
              {q.sourceTag && (
                <span className="text-[11px] font-medium text-slate-400">{q.sourceTag}</span>
              )}
            </div>

            <p className="whitespace-pre-line text-sm font-medium text-slate-900 sm:text-[15px]">
              {q.text}
            </p>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {q.options.map((opt, oi) => {
                const isRight = oi === q.correctIndex;
                return (
                  <div
                    key={oi}
                    className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-sm ${
                      showAnswers && isRight
                        ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-900'
                        : 'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span className="font-bold">{letters[oi]}</span>
                    <span className="flex-1">{opt}</span>
                    {showAnswers && isRight && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                    )}
                  </div>
                );
              })}
            </div>

            {showAnswers && (
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50/70 px-3.5 py-2.5 text-xs text-slate-700">
                <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
                <div>
                  <span className="font-bold text-blue-900">Explanation: </span>
                  {q.explanation}
                </div>
              </div>
            )}
          </div>
        ))}
      </main>
    </div>
  );
};
