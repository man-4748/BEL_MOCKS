import React, { useMemo, useState } from 'react';
import { Heart, RefreshCw, Rocket, Sparkles, Star, Sun, X } from 'lucide-react';

interface Props {
  onClose: () => void;
}

interface MotivationCard {
  badge: string;
  headline: string;
  line: string;
  subline: string;
  gradient: string;
  pillBg: string;
  btnGradient: string;
}

const MOTIVATION_QUOTES: MotivationCard[] = [
  {
    badge: 'Future BEL Probationary Engineer',
    headline: 'You’ve got this, Gauri! ✨',
    line: 'Every single MCQ you solve today is one quiet step closer to seeing your name on the BEL selection list.',
    subline: 'Stay calm, trust your preparation, and let your hard work shine.',
    gradient: 'from-rose-500 via-fuchsia-500 to-indigo-600',
    pillBg: 'bg-rose-100 text-rose-800 border-rose-200',
    btnGradient: 'from-rose-500 to-indigo-600',
  },
  {
    badge: 'Bright & Unstoppable',
    headline: 'Keep smiling, Gauri! 🌸',
    line: 'Even on tough numericals, remember how far you have already come—and how capable you truly are.',
    subline: 'One question at a time, one concept at a time. You are doing amazingly well!',
    gradient: 'from-amber-400 via-pink-500 to-purple-600',
    pillBg: 'bg-amber-100 text-amber-900 border-amber-200',
    btnGradient: 'from-amber-500 to-pink-600',
  },
  {
    badge: 'Consistency Queen',
    headline: 'Shine bright today, Gauri! 🌟',
    line: 'Small daily mock tests turn big dreams into calm, effortless exam-day confidence.',
    subline: 'Take a deep breath—your focus and grace are your greatest superpowers.',
    gradient: 'from-cyan-500 via-blue-600 to-violet-600',
    pillBg: 'bg-sky-100 text-sky-900 border-sky-200',
    btnGradient: 'from-cyan-500 to-violet-600',
  },
  {
    badge: 'BEL 2026 Dream Team',
    headline: 'Believe in yourself, Gauri! 💫',
    line: 'Machines obey laws of energy and strength—and so does your journey: steady effort always yields peak efficiency.',
    subline: 'Zero stress, pure progress. Today’s session belongs to you!',
    gradient: 'from-emerald-500 via-teal-500 to-sky-600',
    pillBg: 'bg-emerald-100 text-emerald-900 border-emerald-200',
    btnGradient: 'from-emerald-500 to-sky-600',
  },
  {
    badge: 'Golden Mindset',
    headline: 'Hello Superstar Gauri! 🌈',
    line: 'Mistakes in mock tests are just friendly signposts showing you the exact marks you are about to rescue in the real exam.',
    subline: 'Learn gently, smile proudly, and keep moving forward.',
    gradient: 'from-orange-500 via-rose-500 to-pink-600',
    pillBg: 'bg-orange-100 text-orange-900 border-orange-200',
    btnGradient: 'from-orange-500 to-pink-600',
  },
  {
    badge: 'Pure Dedication',
    headline: 'Sending good vibes, Gauri! 💖',
    line: 'Your consistency on days when nobody is watching is what builds an extraordinary future.',
    subline: 'Grab your rough sheet, sip some water, and enjoy conquering this mock!',
    gradient: 'from-violet-600 via-purple-500 to-pink-500',
    pillBg: 'bg-purple-100 text-purple-900 border-purple-200',
    btnGradient: 'from-violet-600 to-pink-500',
  },
  {
    badge: 'Steady & Fearless',
    headline: 'You are stronger than you think, Gauri! 🦋',
    line: 'Don’t worry about how big the syllabus looks—every topic you revise today lights up another corner of confidence.',
    subline: 'Keep going with a happy heart; great things are lining up for you.',
    gradient: 'from-pink-500 via-rose-400 to-amber-500',
    pillBg: 'bg-pink-100 text-pink-900 border-pink-200',
    btnGradient: 'from-pink-500 to-amber-500',
  },
  {
    badge: 'Navratna Bound',
    headline: 'Ready to rock, Gauri? 🚀',
    line: 'Pressure doesn’t break diamonds—it reveals how brilliantly they shine. And you’re shining brighter every single day!',
    subline: 'Trust your instincts, skip smartly, and ace your accuracy today.',
    gradient: 'from-indigo-600 via-blue-500 to-emerald-500',
    pillBg: 'bg-indigo-100 text-indigo-900 border-indigo-200',
    btnGradient: 'from-indigo-600 to-emerald-500',
  },
  {
    badge: 'Warm Daily Reminder',
    headline: 'Be proud of yourself, Gauri! 🌻',
    line: 'Showing up for yourself every day—even for one mock or one weak topic—is real courage.',
    subline: 'May today bring clarity, calm speed, and a big smile when you hit Submit!',
    gradient: 'from-teal-500 via-emerald-500 to-lime-500',
    pillBg: 'bg-teal-100 text-teal-900 border-teal-200',
    btnGradient: 'from-teal-500 to-emerald-600',
  },
  {
    badge: 'Keep The Spark Alive',
    headline: 'Rooting for you always, Gauri! 🌟',
    line: 'Good things take time, and the sweetest victories belong to those who never stop believing in themselves.',
    subline: 'Let’s turn weak topics into easy marks today—you’ve got this!',
    gradient: 'from-fuchsia-600 via-rose-500 to-orange-400',
    pillBg: 'bg-fuchsia-100 text-fuchsia-900 border-fuchsia-200',
    btnGradient: 'from-fuchsia-600 to-orange-500',
  },
  {
    badge: 'Precision & Grace',
    headline: 'Keep glowing & growing, Gauri! ✨',
    line: 'Remember: you don’t have to be perfect today—just 1% sharper and happier than yesterday.',
    subline: 'Your dream uniform and PSU badge are closer than they appear.',
    gradient: 'from-sky-500 via-indigo-500 to-fuchsia-500',
    pillBg: 'bg-sky-100 text-sky-900 border-sky-200',
    btnGradient: 'from-sky-500 to-fuchsia-600',
  },
  {
    badge: 'Sweet Motivation Boost',
    headline: 'Hey Gauri, breathe & conquer! 💐',
    line: 'Every formula you master and every silly mistake you catch today is a gift to your future self on exam day.',
    subline: 'Stay joyful, stay curious, and enjoy the process!',
    gradient: 'from-rose-500 via-purple-500 to-cyan-500',
    pillBg: 'bg-rose-100 text-rose-900 border-rose-200',
    btnGradient: 'from-rose-500 to-cyan-600',
  },
];

const LAST_QUOTE_KEY = 'bel_gauri_last_quote_idx';

function pickInitialIndex(): number {
  const prevRaw = localStorage.getItem(LAST_QUOTE_KEY);
  const prevIdx = prevRaw !== null ? Number(prevRaw) : -1;
  const candidates = MOTIVATION_QUOTES.map((_, i) => i).filter((i) => i !== prevIdx);
  const chosen = candidates[Math.floor(Math.random() * candidates.length)] ?? 0;
  localStorage.setItem(LAST_QUOTE_KEY, String(chosen));
  return chosen;
}

function getTimeGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good Morning, Gauri';
  if (hr < 17) return 'Good Afternoon, Gauri';
  return 'Good Evening, Gauri';
}

export const GauriWelcomeModal: React.FC<Props> = ({ onClose }) => {
  const [quoteIdx, setQuoteIdx] = useState<number>(() => pickInitialIndex());
  const greeting = useMemo(() => getTimeGreeting(), []);
  const card = MOTIVATION_QUOTES[quoteIdx];

  const cycleQuote = () => {
    const candidates = MOTIVATION_QUOTES.map((_, i) => i).filter((i) => i !== quoteIdx);
    const next = candidates[Math.floor(Math.random() * candidates.length)] ?? 0;
    localStorage.setItem(LAST_QUOTE_KEY, String(next));
    setQuoteIdx(next);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-white/40 animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Colorful Animated Gradient Top Banner */}
        <div className={`relative bg-gradient-to-br ${card.gradient} px-6 pt-7 pb-9 text-white`}>
          {/* Decorative glowing bubbles */}
          <div className="pointer-events-none absolute -top-8 -right-8 h-32 w-32 rounded-full bg-white/20 blur-xl" />
          <div className="pointer-events-none absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-yellow-200/20 blur-xl" />

          <button
            onClick={onClose}
            aria-label="Close welcome popup"
            className="absolute right-4 top-4 rounded-full bg-white/20 p-1.5 text-white transition hover:bg-white/30"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="relative flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/90">
            <Sun className="h-4 w-4 text-amber-200 animate-spin-slow" />
            <span>{greeting}</span>
          </div>

          <h2 className="relative mt-2 text-2xl font-black tracking-tight sm:text-3xl drop-shadow-sm">
            {card.headline}
          </h2>

          <div className="relative mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-amber-200" />
            <span>{card.badge}</span>
          </div>
        </div>

        {/* Floating Heart Icon Bridge */}
        <div className="-mt-5 flex justify-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg ring-4 ring-white">
            <Heart className="h-5 w-5 fill-rose-500 text-rose-500 animate-pulse" />
          </div>
        </div>

        {/* Message Body */}
        <div className="px-6 pt-3 pb-6 text-center">
          <p className="text-base font-bold leading-relaxed text-slate-800 sm:text-lg">
            “{card.line}”
          </p>
          <p className="mt-2.5 text-xs font-medium text-slate-500 sm:text-sm">{card.subline}</p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-bold ${card.pillBg}`}
            >
              <Star className="h-3 w-3 fill-current" />
              BEL Mechanical CBT Ready
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-slate-600">
              Line #{quoteIdx + 1} of {MOTIVATION_QUOTES.length}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <button
              onClick={cycleQuote}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Another Boost
            </button>

            <button
              onClick={onClose}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r ${card.btnGradient} px-5 py-2.5 text-sm font-extrabold text-white shadow-md transition hover:opacity-95`}
            >
              <Rocket className="h-4 w-4" />
              Let’s Crack BEL Today!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
