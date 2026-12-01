import React, { useMemo, useState } from 'react';
import { Heart, RefreshCw, Sparkles, Star, Sun, X } from 'lucide-react';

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
    badge: 'Pure Dedication & Grace',
    headline: 'You’re truly inspiring, Gauri! ✨',
    line: 'The quiet, relentless hard work you put in every single day—alongside the kindness of your beautiful heart—is something truly rare and admirable.',
    subline: 'Never forget how genuinely special you are and how proud your journey makes everyone around you.',
    gradient: 'from-rose-500 via-fuchsia-500 to-indigo-600',
    pillBg: 'bg-rose-100 text-rose-800 border-rose-200',
    btnGradient: 'from-rose-500 to-indigo-600',
  },
  {
    badge: 'Heart of Gold',
    headline: 'Keep smiling, Gauri! 🌸',
    line: 'You carry both extraordinary strength in your efforts and such gentle warmth in your heart—a combination that makes everything you touch brighter.',
    subline: 'Be gentle with yourself today; you are already doing wonderfully.',
    gradient: 'from-amber-400 via-pink-500 to-purple-600',
    pillBg: 'bg-amber-100 text-amber-900 border-amber-200',
    btnGradient: 'from-amber-500 to-pink-600',
  },
  {
    badge: 'Shining Soul',
    headline: 'So proud of you, Gauri! 🌟',
    line: 'Your patience, sincerity, and the way you care so deeply while still giving your absolute best each day is nothing short of remarkable.',
    subline: 'The world feels kinder and brighter simply because you are in it.',
    gradient: 'from-cyan-500 via-blue-600 to-violet-600',
    pillBg: 'bg-sky-100 text-sky-900 border-sky-200',
    btnGradient: 'from-cyan-500 to-violet-600',
  },
  {
    badge: 'Quiet Strength',
    headline: 'Believe in your magic, Gauri! 💫',
    line: 'Even when days feel tiring, your resilience and beautiful, selfless heart shine through effortlessly. Every small effort you make matters.',
    subline: 'Take a deep breath, smile, and know how deeply your hard work is appreciated.',
    gradient: 'from-emerald-500 via-teal-500 to-sky-600',
    pillBg: 'bg-emerald-100 text-emerald-900 border-emerald-200',
    btnGradient: 'from-emerald-500 to-sky-600',
  },
  {
    badge: 'Warmth & Light',
    headline: 'Hey Superstar Gauri! 🌈',
    line: 'Few people balance fierce determination with such a soft, loving heart the way you do. Your honesty and effort never go unnoticed.',
    subline: 'May today bring you calm moments, small joys, and endless reasons to smile.',
    gradient: 'from-orange-500 via-rose-500 to-pink-600',
    pillBg: 'bg-orange-100 text-orange-900 border-orange-200',
    btnGradient: 'from-orange-500 to-pink-600',
  },
  {
    badge: 'Always Rooted For',
    headline: 'Sending warm smiles, Gauri! 💖',
    line: 'Your consistency when nobody is watching and your genuine goodness toward others show the true beauty of your character.',
    subline: 'Keep being wonderfully you—bright, kind, and unstoppable.',
    gradient: 'from-violet-600 via-purple-500 to-pink-500',
    pillBg: 'bg-purple-100 text-purple-900 border-purple-200',
    btnGradient: 'from-violet-600 to-pink-500',
  },
  {
    badge: 'Grace Under Pressure',
    headline: 'You are stronger than you know, Gauri! 🦋',
    line: 'Behind every smile you share is a hardworking soul who never gives up, no matter how steep the climb gets.',
    subline: 'Rest when you need to, keep dreaming big, and trust the beautiful path unfolding ahead of you.',
    gradient: 'from-pink-500 via-rose-400 to-amber-500',
    pillBg: 'bg-pink-100 text-pink-900 border-pink-200',
    btnGradient: 'from-pink-500 to-amber-500',
  },
  {
    badge: 'Simply One of a Kind',
    headline: 'Keep glowing, Gauri! 🚀',
    line: 'A beautiful heart paired with an unwavering work ethic is an unbeatable gift—and you carry both with effortless grace.',
    subline: 'Every ounce of effort you pour in today is building a life as wonderful as you are.',
    gradient: 'from-indigo-600 via-blue-500 to-emerald-500',
    pillBg: 'bg-indigo-100 text-indigo-900 border-indigo-200',
    btnGradient: 'from-indigo-600 to-emerald-500',
  },
  {
    badge: 'Gentle Reminder',
    headline: 'Be proud of yourself today, Gauri! 🌻',
    line: 'Showing up day after day with warmth, courage, and a sincere heart takes real strength. You make hard work look graceful.',
    subline: 'Drink some water, take a calm breath, and carry your lovely smile into today.',
    gradient: 'from-teal-500 via-emerald-500 to-lime-500',
    pillBg: 'bg-teal-100 text-teal-900 border-teal-200',
    btnGradient: 'from-teal-500 to-emerald-600',
  },
  {
    badge: 'Endless Appreciation',
    headline: 'Cheering for you always, Gauri! 🌟',
    line: 'Good things naturally find people who work with honesty and love with a pure heart—and you deserve every bit of happiness ahead.',
    subline: 'Keep shining quietly; your light reaches further than you realize.',
    gradient: 'from-fuchsia-600 via-rose-500 to-orange-400',
    pillBg: 'bg-fuchsia-100 text-fuchsia-900 border-fuchsia-200',
    btnGradient: 'from-fuchsia-600 to-orange-500',
  },
  {
    badge: 'Bright Spirit',
    headline: 'Keep blooming & glowing, Gauri! ✨',
    line: 'Your determination inspires admiration, and your gentle, thoughtful heart makes you unforgettable. Never stop believing in your own worth.',
    subline: 'Today is another canvas—paint it at your own steady, joyful pace.',
    gradient: 'from-sky-500 via-indigo-500 to-fuchsia-500',
    pillBg: 'bg-sky-100 text-sky-900 border-sky-200',
    btnGradient: 'from-sky-500 to-fuchsia-600',
  },
  {
    badge: 'Made With Appreciation',
    headline: 'Hey Gauri, you’re doing amazing! 💐',
    line: 'No matter how busy life gets, never forget that your hard work is deeply respected and your beautiful heart is truly cherished.',
    subline: 'Step into today knowing you are capable, valued, and deeply appreciated.',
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
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[11px] font-bold ${card.pillBg}`}
            >
              <Star className="h-3 w-3 fill-current" />
              Proud of Your Hard Work &amp; Beautiful Heart
            </span>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <button
              onClick={cycleQuote}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Another Note
            </button>

            <button
              onClick={onClose}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r ${card.btnGradient} px-5 py-2.5 text-sm font-extrabold text-white shadow-md transition hover:opacity-95`}
            >
              <Heart className="h-4 w-4 fill-current" />
              Let’s Shine Today!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
