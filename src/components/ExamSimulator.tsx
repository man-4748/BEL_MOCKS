import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calculator,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Flag,
  HelpCircle,
  LayoutGrid,
  RotateCcw,
  Save,
  Send,
  User,
  X,
  AlertTriangle,
} from 'lucide-react';
import {
  MockTest,
  Question,
  QuestionResponseState,
  QuestionVisitStatus,
  SectionId,
} from '../types';
import { ScientificCalculator } from './ScientificCalculator';

interface Props {
  test: MockTest;
  candidateName: string;
  onSubmit: (responses: Record<string, QuestionResponseState>, timeUsedSeconds: number) => void;
  onExit: () => void;
}

function formatHHMMSS(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, '0')).join(':');
}

export const ExamSimulator: React.FC<Props> = ({
  test,
  candidateName,
  onSubmit,
  onExit,
}) => {
  const totalDurationSeconds = test.durationMinutes * 60;
  const startTimeRef = useRef<number>(Date.now());
  const endTimeRef = useRef<number>(Date.now() + totalDurationSeconds * 1000);
  const lastQuestionTickRef = useRef<number>(Date.now());
  const hasAutoSubmittedRef = useRef<boolean>(false);

  const [remainingSeconds, setRemainingSeconds] = useState<number>(totalDurationSeconds);
  const [activeSection, setActiveSection] = useState<SectionId>(test.sections[0].id);
  const [currentIndexInSection, setCurrentIndexInSection] = useState<number>(0);

  const [responses, setResponses] = useState<Record<string, QuestionResponseState>>(() => {
    const init: Record<string, QuestionResponseState> = {};
    test.questions.forEach((q, idx) => {
      init[q.id] = {
        selectedOption: null,
        status: idx === 0 ? 'not_answered' : 'not_visited',
        timeSpentSeconds: 0,
      };
    });
    return init;
  });

  const [showCalculator, setShowCalculator] = useState(false);
  const [showQuestionPaper, setShowQuestionPaper] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showTopicHint, setShowTopicHint] = useState(false);
  const [showMobilePalette, setShowMobilePalette] = useState(false);

  const sectionQuestionsMap = useMemo(() => {
    const map = new Map<SectionId, Question[]>();
    test.sections.forEach((s) => map.set(s.id, []));
    test.questions.forEach((q) => {
      const list = map.get(q.section);
      if (list) list.push(q);
    });
    return map;
  }, [test]);

  const activeSectionQuestions = sectionQuestionsMap.get(activeSection) || [];
  const currentQuestion: Question | undefined = activeSectionQuestions[currentIndexInSection];

  // Keep a ref to latest responses & active question for accurate timer auto-submit
  const responsesRef = useRef(responses);
  responsesRef.current = responses;
  const currentQuestionRef = useRef(currentQuestion);
  currentQuestionRef.current = currentQuestion;

  // Flush elapsed time on current question
  const flushCurrentQuestionTime = () => {
    const now = Date.now();
    const deltaSec = Math.max(0, Math.round((now - lastQuestionTickRef.current) / 1000));
    lastQuestionTickRef.current = now;
    const cq = currentQuestionRef.current;
    if (!cq || deltaSec === 0) return;
    setResponses((prev) => {
      const cur = prev[cq.id];
      if (!cur) return prev;
      return {
        ...prev,
        [cq.id]: {
          ...cur,
          timeSpentSeconds: cur.timeSpentSeconds + deltaSec,
        },
      };
    });
  };

  // Accurate wall-clock timer
  useEffect(() => {
    const interval = window.setInterval(() => {
      const now = Date.now();
      const rem = Math.max(0, Math.ceil((endTimeRef.current - now) / 1000));
      setRemainingSeconds(rem);

      if (rem <= 0 && !hasAutoSubmittedRef.current) {
        hasAutoSubmittedRef.current = true;
        window.clearInterval(interval);
        const used = Math.min(
          totalDurationSeconds,
          Math.round((now - startTimeRef.current) / 1000)
        );
        onSubmit(responsesRef.current, used);
      }
    }, 250);

    return () => window.clearInterval(interval);
  }, [onSubmit, totalDurationSeconds]);

  const navigateTo = (secId: SectionId, indexInSec: number) => {
    flushCurrentQuestionTime();
    const targetList = sectionQuestionsMap.get(secId) || [];
    const targetQ = targetList[indexInSec];
    if (!targetQ) return;

    setActiveSection(secId);
    setCurrentIndexInSection(indexInSec);
    setResponses((prev) => {
      const cur = prev[targetQ.id];
      if (cur && cur.status === 'not_visited') {
        return {
          ...prev,
          [targetQ.id]: { ...cur, status: 'not_answered' },
        };
      }
      return prev;
    });
  };

  const handleSelectOption = (optIdx: number) => {
    if (!currentQuestion) return;
    setResponses((prev) => {
      const cur = prev[currentQuestion.id];
      const nextStatus: QuestionVisitStatus =
        cur.status === 'marked' || cur.status === 'answered_marked'
          ? 'answered_marked'
          : 'answered';
      return {
        ...prev,
        [currentQuestion.id]: {
          ...cur,
          selectedOption: optIdx,
          status: nextStatus,
        },
      };
    });
  };

  const handleClearResponse = () => {
    if (!currentQuestion) return;
    setResponses((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        ...prev[currentQuestion.id],
        selectedOption: null,
        status: 'not_answered',
      },
    }));
  };

  const advanceNext = () => {
    if (currentIndexInSection + 1 < activeSectionQuestions.length) {
      navigateTo(activeSection, currentIndexInSection + 1);
    } else {
      const secIdx = test.sections.findIndex((s) => s.id === activeSection);
      const nextSec = test.sections[(secIdx + 1) % test.sections.length];
      navigateTo(nextSec.id, 0);
    }
  };

  const handleSaveAndNext = () => {
    if (!currentQuestion) return;
    setResponses((prev) => {
      const cur = prev[currentQuestion.id];
      const hasAns = cur.selectedOption !== null;
      return {
        ...prev,
        [currentQuestion.id]: {
          ...cur,
          status: hasAns ? 'answered' : 'not_answered',
        },
      };
    });
    advanceNext();
  };

  const handleMarkForReviewAndNext = () => {
    if (!currentQuestion) return;
    setResponses((prev) => {
      const cur = prev[currentQuestion.id];
      const hasAns = cur.selectedOption !== null;
      return {
        ...prev,
        [currentQuestion.id]: {
          ...cur,
          status: hasAns ? 'answered_marked' : 'marked',
        },
      };
    });
    advanceNext();
  };

  const handlePrevious = () => {
    if (currentIndexInSection > 0) {
      navigateTo(activeSection, currentIndexInSection - 1);
    } else {
      const secIdx = test.sections.findIndex((s) => s.id === activeSection);
      const prevSec = test.sections[(secIdx - 1 + test.sections.length) % test.sections.length];
      const prevList = sectionQuestionsMap.get(prevSec.id) || [];
      navigateTo(prevSec.id, Math.max(0, prevList.length - 1));
    }
  };

  const triggerFinalSubmit = () => {
    if (hasAutoSubmittedRef.current) return;
    hasAutoSubmittedRef.current = true;
    flushCurrentQuestionTime();
    const used = Math.min(
      totalDurationSeconds,
      Math.round((Date.now() - startTimeRef.current) / 1000)
    );
    onSubmit(responsesRef.current, used);
  };

  // Palette counts (overall & active section)
  const overallCounts = useMemo(() => {
    let answered = 0;
    let notAnswered = 0;
    let notVisited = 0;
    let marked = 0;
    let answeredMarked = 0;
    test.questions.forEach((q) => {
      const st = responses[q.id]?.status || 'not_visited';
      if (st === 'answered') answered++;
      else if (st === 'not_answered') notAnswered++;
      else if (st === 'not_visited') notVisited++;
      else if (st === 'marked') marked++;
      else if (st === 'answered_marked') answeredMarked++;
    });
    return { answered, notAnswered, notVisited, marked, answeredMarked };
  }, [responses, test.questions]);

  const isLowTime = remainingSeconds <= 300; // <= 5 mins
  const letters = ['A', 'B', 'C', 'D'];

  const getPaletteClass = (st: QuestionVisitStatus, isCurrent: boolean) => {
    const ring = isCurrent ? 'ring-2 ring-offset-1 ring-blue-700 scale-105' : '';
    switch (st) {
      case 'answered':
        return `bg-emerald-600 text-white border-emerald-700 ${ring}`;
      case 'not_answered':
        return `bg-rose-600 text-white border-rose-700 ${ring}`;
      case 'marked':
        return `bg-purple-700 text-white border-purple-800 rounded-full ${ring}`;
      case 'answered_marked':
        return `bg-purple-700 text-white border-purple-800 rounded-full relative ${ring}`;
      default:
        return `bg-slate-200 text-slate-800 border-slate-300 ${ring}`;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 select-none lg:h-screen lg:overflow-hidden">
      {/* Top TCS iON Official Header */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 bg-[#1c3d6e] px-3 py-2 text-white shadow sm:px-4">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-white font-black text-[#1c3d6e] text-xs tracking-tight sm:h-9 sm:w-9">
            BEL
          </div>
          <div className="min-w-0">
            <div className="truncate text-xs font-bold leading-tight sm:text-base">{test.title}</div>
            <div className="hidden text-[11px] text-sky-200 sm:block">
              Bharat Electronics Limited • Probationary Engineer (Mechanical) CBT
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
          <button
            onClick={() => setShowCalculator((c) => !c)}
            className="inline-flex items-center gap-1.5 rounded bg-sky-700/80 px-2 py-1.5 text-xs font-semibold hover:bg-sky-600 sm:px-2.5"
            title="Scientific Calculator"
          >
            <Calculator className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Calculator</span>
          </button>

          <button
            onClick={() => setShowQuestionPaper(true)}
            className="inline-flex items-center gap-1.5 rounded bg-sky-700/80 px-2 py-1.5 text-xs font-semibold hover:bg-sky-600 sm:px-2.5"
            title="Full Question Paper"
          >
            <FileText className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Question Paper</span>
          </button>

          <button
            onClick={() => setShowInstructions(true)}
            className="hidden sm:inline-flex items-center gap-1.5 rounded bg-sky-700/80 px-2.5 py-1.5 text-xs font-semibold hover:bg-sky-600"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Instructions</span>
          </button>

          <button
            onClick={() => setShowMobilePalette(true)}
            className="inline-flex items-center gap-1 rounded bg-amber-500 px-2.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400 lg:hidden"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Palette</span>
          </button>

          <div
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-mono text-xs font-bold shadow-inner sm:text-sm ${
              isLowTime
                ? 'bg-rose-600 text-white animate-pulse'
                : 'bg-slate-900 text-amber-300'
            }`}
          >
            <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span>{formatHHMMSS(remainingSeconds)}</span>
          </div>

          <button
            onClick={() => setShowSubmitModal(true)}
            className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 lg:hidden"
          >
            <Send className="h-3 w-3" />
            Submit
          </button>

          <button
            onClick={onExit}
            className="rounded border border-white/30 px-2 py-1 text-xs font-medium text-sky-100 hover:bg-white/10 sm:px-2.5"
          >
            Exit
          </button>
        </div>
      </header>

      {/* Section Tabs Bar */}
      <div className="flex flex-col gap-1.5 border-b border-slate-300 bg-slate-200 px-3 py-1.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="tcs-scroll flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
          <span className="mr-1 shrink-0 text-[11px] font-bold uppercase tracking-wider text-slate-600 sm:text-xs">
            Sections:
          </span>
          {test.sections.map((sec) => {
            const secQs = sectionQuestionsMap.get(sec.id) || [];
            const secAnswered = secQs.filter(
              (q) => responses[q.id]?.selectedOption !== null
            ).length;
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                onClick={() => navigateTo(sec.id, 0)}
                className={`flex shrink-0 items-center gap-1.5 rounded-t-md border px-2.5 py-1.5 text-xs font-bold transition sm:gap-2 sm:px-3 sm:text-sm ${
                  isActive
                    ? 'border-blue-700 bg-blue-700 text-white shadow-sm'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="sm:hidden">{sec.shortName}</span>
                <span className="hidden sm:inline">{sec.name}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] sm:text-[11px] ${
                    isActive ? 'bg-blue-900 text-sky-100' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {secAnswered}/{secQs.length}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-3 text-xs text-slate-700 sm:justify-end">
          <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium">
            <input
              type="checkbox"
              checked={showTopicHint}
              onChange={(e) => setShowTopicHint(e.target.checked)}
              className="rounded border-slate-400"
            />
            Show Topic Tag
          </label>
          <span className="rounded bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800">
            +{test.positiveMarks} / -{test.negativeMarks}
          </span>
        </div>
      </div>

      {/* Main Split Body */}
      <div className="flex flex-1 flex-col lg:min-h-0 lg:flex-row lg:overflow-hidden">
        {/* Left: Question Display + Action Bar */}
        <div className="flex flex-1 flex-col bg-white lg:min-h-0 lg:overflow-hidden">
          {/* Question Sub-header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5 sm:px-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-slate-900">
                Question No. {currentQuestion?.questionNumber ?? 1}
              </span>
              {showTopicHint && currentQuestion && (
                <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-800">
                  {currentQuestion.topic} • {currentQuestion.subtopic}
                </span>
              )}
            </div>
            <div className="text-[11px] font-semibold text-slate-600 sm:text-xs">
              Marks: <span className="text-emerald-700">+{test.positiveMarks}</span> |
              Negative: <span className="text-rose-700">-{test.negativeMarks}</span>
            </div>
          </div>

          {/* Question Stem & Options */}
          <div className="tcs-scroll flex-1 overflow-y-auto p-4 sm:p-6">
            {currentQuestion ? (
              <div className="mx-auto max-w-4xl">
                <p className="whitespace-pre-line text-base font-medium leading-relaxed text-slate-900">
                  {currentQuestion.text}
                </p>

                <div className="mt-6 space-y-3">
                  {currentQuestion.options.map((opt, idx) => {
                    const isSelected =
                      responses[currentQuestion.id]?.selectedOption === idx;
                    return (
                      <label
                        key={idx}
                        onClick={() => handleSelectOption(idx)}
                        className={`flex cursor-pointer items-start gap-3.5 rounded-lg border p-3.5 transition ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50/90 ring-1 ring-blue-600'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`q-${currentQuestion.id}`}
                          checked={isSelected}
                          onChange={() => handleSelectOption(idx)}
                          className="mt-1 h-4 w-4 accent-blue-700"
                        />
                        <div className="flex-1 text-sm sm:text-[15px] text-slate-800">
                          <span className="mr-2 font-bold text-slate-700">({letters[idx]})</span>
                          <span>{opt}</span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="text-slate-500">No questions in this section.</div>
            )}
          </div>

          {/* Bottom TCS iON Controls */}
          <div className="sticky bottom-0 z-20 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-3 py-2.5 shadow-sm sm:px-4 sm:py-3 lg:static lg:shadow-none">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                onClick={handleMarkForReviewAndNext}
                className="inline-flex items-center gap-1 rounded border border-purple-700 bg-purple-50 px-2.5 py-2 text-[11px] font-bold text-purple-800 hover:bg-purple-100 sm:gap-1.5 sm:px-3 sm:text-sm"
              >
                <Flag className="h-3.5 w-3.5" />
                <span className="sm:hidden">Mark &amp; Next</span>
                <span className="hidden sm:inline">Mark for Review &amp; Next</span>
              </button>
              <button
                onClick={handleClearResponse}
                className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-2 text-[11px] font-bold text-slate-700 hover:bg-slate-100 sm:gap-1.5 sm:px-3 sm:text-sm"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="sm:hidden">Clear</span>
                <span className="hidden sm:inline">Clear Response</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={handlePrevious}
                className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 sm:px-3 sm:text-sm"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>
              <button
                onClick={handleSaveAndNext}
                className="inline-flex items-center gap-1 rounded bg-emerald-600 px-3 py-2 text-xs font-bold text-white shadow hover:bg-emerald-700 sm:gap-1.5 sm:px-4 sm:text-sm"
              >
                <Save className="h-3.5 w-3.5" />
                Save &amp; Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Right Sidebar: Candidate + Question Palette */}
        <aside className="hidden w-80 min-h-0 flex-col border-l border-slate-300 bg-[#e9f0f7] lg:flex">
          {/* Candidate Badge */}
          <div className="flex items-center gap-3 border-b border-slate-300 bg-white px-4 py-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-900 text-white">
              <User className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-slate-900">{candidateName}</div>
              <div className="text-[11px] text-slate-500">
                Answered: {overallCounts.answered + overallCounts.answeredMarked} /{' '}
                {test.questions.length}
              </div>
            </div>
          </div>

          {/* Official Status Legend */}
          <div className="grid grid-cols-2 gap-2 border-b border-slate-300 bg-white/80 p-3 text-[11px] font-semibold text-slate-700">
            <div className="flex items-center gap-1.5">
              <span className="inline-flex h-5 w-6 items-center justify-center rounded bg-emerald-600 text-white font-bold">
                {overallCounts.answered}
              </span>
              Answered
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex h-5 w-6 items-center justify-center rounded bg-rose-600 text-white font-bold">
                {overallCounts.notAnswered}
              </span>
              Not Answered
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex h-5 w-6 items-center justify-center rounded bg-slate-200 border border-slate-300 text-slate-800 font-bold">
                {overallCounts.notVisited}
              </span>
              Not Visited
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex h-5 w-6 items-center justify-center rounded-full bg-purple-700 text-white font-bold">
                {overallCounts.marked}
              </span>
              Marked Review
            </div>
            <div className="col-span-2 flex items-center gap-1.5">
              <span className="relative inline-flex h-5 w-6 items-center justify-center rounded-full bg-purple-700 text-white font-bold">
                {overallCounts.answeredMarked}
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border border-white bg-emerald-400" />
              </span>
              Answered &amp; Marked for Review (will be evaluated)
            </div>
          </div>

          {/* Section Palette Header */}
          <div className="bg-[#336699] px-3 py-1.5 text-xs font-bold text-white">
            {test.sections.find((s) => s.id === activeSection)?.name} — Choose a Question
          </div>

          {/* Palette Grid */}
          <div className="tcs-scroll flex-1 overflow-y-auto p-3">
            <div className="grid grid-cols-5 gap-2">
              {activeSectionQuestions.map((q, idx) => {
                const st = responses[q.id]?.status || 'not_visited';
                const isCur = idx === currentIndexInSection;
                return (
                  <button
                    key={q.id}
                    onClick={() => navigateTo(activeSection, idx)}
                    className={`h-9 border text-xs font-bold transition ${getPaletteClass(
                      st,
                      isCur
                    )}`}
                  >
                    {q.questionNumber}
                    {st === 'answered_marked' && (
                      <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border border-white bg-emerald-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit Exam CTA */}
          <div className="border-t border-slate-300 bg-white p-3">
            <button
              onClick={() => setShowSubmitModal(true)}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1c3d6e] py-2.5 text-sm font-bold text-white shadow hover:bg-blue-900"
            >
              <Send className="h-4 w-4" />
              Submit Exam
            </button>
          </div>
        </aside>
      </div>

      {/* Mobile Question Palette Drawer */}
      {showMobilePalette && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/60 lg:hidden"
          onClick={() => setShowMobilePalette(false)}
        >
          <div
            className="flex h-full w-80 max-w-[90vw] flex-col bg-[#e9f0f7] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-300 bg-[#1c3d6e] px-4 py-3 text-white">
              <div>
                <div className="text-sm font-bold">{candidateName}</div>
                <div className="text-[11px] text-sky-200">
                  Answered: {overallCounts.answered + overallCounts.answeredMarked} /{' '}
                  {test.questions.length}
                </div>
              </div>
              <button
                onClick={() => setShowMobilePalette(false)}
                className="rounded p-1 hover:bg-white/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 border-b border-slate-300 bg-white p-3 text-[11px] font-semibold text-slate-700">
              <div className="flex items-center gap-1.5">
                <span className="inline-flex h-5 w-6 items-center justify-center rounded bg-emerald-600 text-white font-bold">
                  {overallCounts.answered}
                </span>
                Answered
              </div>
              <div className="flex items-center gap-1.5">
                <span className="inline-flex h-5 w-6 items-center justify-center rounded bg-rose-600 text-white font-bold">
                  {overallCounts.notAnswered}
                </span>
                Not Answered
              </div>
              <div className="flex items-center gap-1.5">
                <span className="inline-flex h-5 w-6 items-center justify-center rounded bg-slate-200 border border-slate-300 text-slate-800 font-bold">
                  {overallCounts.notVisited}
                </span>
                Not Visited
              </div>
              <div className="flex items-center gap-1.5">
                <span className="inline-flex h-5 w-6 items-center justify-center rounded-full bg-purple-700 text-white font-bold">
                  {overallCounts.marked}
                </span>
                Marked
              </div>
            </div>

            <div className="bg-[#336699] px-3 py-1.5 text-xs font-bold text-white">
              {test.sections.find((s) => s.id === activeSection)?.name} — Tap Question
            </div>

            <div className="tcs-scroll flex-1 overflow-y-auto p-3">
              <div className="grid grid-cols-5 gap-2">
                {activeSectionQuestions.map((q, idx) => {
                  const st = responses[q.id]?.status || 'not_visited';
                  const isCur = idx === currentIndexInSection;
                  return (
                    <button
                      key={q.id}
                      onClick={() => {
                        navigateTo(activeSection, idx);
                        setShowMobilePalette(false);
                      }}
                      className={`h-9 border text-xs font-bold transition ${getPaletteClass(
                        st,
                        isCur
                      )}`}
                    >
                      {q.questionNumber}
                      {st === 'answered_marked' && (
                        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border border-white bg-emerald-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-slate-300 bg-white p-3">
              <button
                onClick={() => {
                  setShowMobilePalette(false);
                  setShowSubmitModal(true);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1c3d6e] py-2.5 text-sm font-bold text-white shadow hover:bg-blue-900"
              >
                <Send className="h-4 w-4" />
                Submit Exam
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scientific Calculator */}
      {showCalculator && <ScientificCalculator onClose={() => setShowCalculator(false)} />}

      {/* Question Paper Modal */}
      {showQuestionPaper && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="flex max-h-[85vh] w-full max-w-4xl flex-col rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b px-5 py-3">
              <h3 className="text-base font-bold text-slate-900">
                Full Question Paper — {test.sections.find((s) => s.id === activeSection)?.name}
              </h3>
              <button
                onClick={() => setShowQuestionPaper(false)}
                className="rounded p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="tcs-scroll flex-1 overflow-y-auto p-5 space-y-4">
              {activeSectionQuestions.map((q, idx) => (
                <div key={q.id} className="border-b border-slate-100 pb-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-blue-800">
                      Q{q.questionNumber}.
                    </span>
                    <button
                      onClick={() => {
                        navigateTo(activeSection, idx);
                        setShowQuestionPaper(false);
                      }}
                      className="text-xs font-semibold text-blue-600 hover:underline"
                    >
                      Jump to Q{q.questionNumber} →
                    </button>
                  </div>
                  <p className="mt-1 whitespace-pre-line text-sm text-slate-800">{q.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Instructions Modal */}
      {showInstructions && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-xl rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-slate-900">BEL CBT Exam Instructions</h3>
              <button onClick={() => setShowInstructions(false)}>
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <ul className="mt-4 space-y-2 text-sm text-slate-700 list-disc pl-5">
              <li>
                Total Duration: <strong>{test.durationMinutes} minutes</strong> for{' '}
                <strong>{test.questions.length} questions</strong> across 3 sections.
              </li>
              <li>
                Marking Scheme: <strong>+{test.positiveMarks} mark</strong> for correct answer,{' '}
                <strong>−{test.negativeMarks} mark</strong> negative marking for incorrect answer,
                and 0 for unattempted questions.
              </li>
              <li>
                Questions marked as <strong>Answered &amp; Marked for Review</strong> ARE evaluated
                for scoring, matching official TCS iON rules.
              </li>
              <li>
                You can freely switch between General Aptitude, Reasoning, and Mechanical Engineering
                sections anytime before submitting.
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* Submit Summary Confirmation Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-2 text-amber-600">
              <AlertTriangle className="h-5 w-5" />
              <h3 className="text-lg font-bold text-slate-900">Confirm Exam Submission</h3>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Time Remaining: <span className="font-mono font-bold">{formatHHMMSS(remainingSeconds)}</span>.
              Once submitted, you cannot change your answers.
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b bg-slate-100 text-slate-700">
                    <th className="p-2">Section</th>
                    <th className="p-2 text-center">Total</th>
                    <th className="p-2 text-center text-emerald-700">Answered</th>
                    <th className="p-2 text-center text-rose-700">Not Answered</th>
                    <th className="p-2 text-center text-purple-700">Marked</th>
                    <th className="p-2 text-center text-slate-500">Not Visited</th>
                  </tr>
                </thead>
                <tbody>
                  {test.sections.map((sec) => {
                    const qs = sectionQuestionsMap.get(sec.id) || [];
                    const ans = qs.filter(
                      (q) =>
                        responses[q.id]?.status === 'answered' ||
                        responses[q.id]?.status === 'answered_marked'
                    ).length;
                    const notAns = qs.filter(
                      (q) => responses[q.id]?.status === 'not_answered'
                    ).length;
                    const mrk = qs.filter(
                      (q) =>
                        responses[q.id]?.status === 'marked' ||
                        responses[q.id]?.status === 'answered_marked'
                    ).length;
                    const notVis = qs.filter(
                      (q) => responses[q.id]?.status === 'not_visited'
                    ).length;
                    return (
                      <tr key={sec.id} className="border-b">
                        <td className="p-2 font-semibold">{sec.name}</td>
                        <td className="p-2 text-center">{qs.length}</td>
                        <td className="p-2 text-center font-bold text-emerald-700">{ans}</td>
                        <td className="p-2 text-center font-bold text-rose-700">{notAns}</td>
                        <td className="p-2 text-center font-bold text-purple-700">{mrk}</td>
                        <td className="p-2 text-center text-slate-500">{notVis}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setShowSubmitModal(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Resume Test
              </button>
              <button
                onClick={triggerFinalSubmit}
                className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700"
              >
                Yes, Submit &amp; View Result
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
