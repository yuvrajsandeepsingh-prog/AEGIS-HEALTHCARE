import React, { useState, useEffect } from 'react';
import { Sparkles, Sun, Heart, Coffee, Leaf, ChevronDown, ChevronUp } from 'lucide-react';

interface ThoughtOfTheDayProps {
  patientName?: string;
}

interface DailyThought {
  quote: string;
  reflection: string;
  theme: string;
  icon: 'sun' | 'heart' | 'leaf' | 'sparkles' | 'coffee';
}

const CURATED_THOUGHTS: DailyThought[] = [
  {
    quote: 'Small steps are still progress. Give yourself time.',
    reflection: 'Recovery is rarely a straight line. Every quiet hour you spend resting and every gentle breath you take is helping your body rebuild.',
    theme: 'Pacing & Healing',
    icon: 'sun'
  },
  {
    quote: 'You deserve patience, care, and kindness — especially from yourself.',
    reflection: 'It is natural to feel tired or vulnerable while recovering. Treat your body with the gentle respect you would give to someone you love deeply.',
    theme: 'Self-Compassion',
    icon: 'heart'
  },
  {
    quote: 'Rest is not time lost; it is essential medicine.',
    reflection: 'Your cells do their deepest healing when you allow yourself to pause without guilt. Listen to what your body is asking of you today.',
    theme: 'Honoring Rest',
    icon: 'leaf'
  },
  {
    quote: 'Take this day one moment, one breath, and one step at a time.',
    reflection: 'You do not need to solve the entire journey today. Just being here and taking each hour as it comes is enough.',
    theme: 'Presence',
    icon: 'coffee'
  },
  {
    quote: 'Healing does not mean being free of discomfort; it means moving gently forward.',
    reflection: 'Acknowledge how far you have already come from your admission and procedure. Give your healing process credit for the quiet work it is doing.',
    theme: 'Steady Recovery',
    icon: 'sparkles'
  },
  {
    quote: 'Asking for help or taking extra time is a sign of wisdom, not weakness.',
    reflection: 'Your care team, loved ones, and clinicians are here to support you. Lean on the care surrounding you whenever you need it.',
    theme: 'Support & Trust',
    icon: 'heart'
  },
  {
    quote: 'Notice the quiet victories: an easier breath, a sip of water, a peaceful moment.',
    reflection: 'Big milestones get celebrated on charts, but it is the small quiet moments of comfort that carry you through each day.',
    theme: 'Quiet Milestones',
    icon: 'sun'
  },
  {
    quote: 'Be gentle with your expectations. Healing follows its own season.',
    reflection: 'Some days will feel stronger than others, and that is a normal part of post-surgical recovery. Steady patience is your greatest ally.',
    theme: 'Patience',
    icon: 'leaf'
  },
  {
    quote: 'Your only job today is to heal and be cared for.',
    reflection: 'Let other concerns wait outside your recovery space. Today belongs to rest, hydration, comfort, and steady renewal.',
    theme: 'Dedicated Healing',
    icon: 'coffee'
  },
  {
    quote: 'Even when progress feels slow, your body is continuously putting itself back together.',
    reflection: 'Trust the quiet resilience working within you. Every day of proper rest and nutrition builds lasting strength.',
    theme: 'Trusting Your Body',
    icon: 'sparkles'
  }
];

export const ThoughtOfTheDay: React.FC<ThoughtOfTheDayProps> = ({ patientName = 'David' }) => {
  const [isMinimized, setIsMinimized] = useState(false);

  // Deterministic daily selection based on local calendar date
  const today = new Date();
  const dateKey = today.toLocaleDateString('en-CA'); // YYYY-MM-DD format
  const formattedDisplayDate = today.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  });

  // Calculate deterministic index using the date string
  const dateHash = dateKey.split('-').reduce((acc, part) => acc * 31 + parseInt(part, 10), 0);
  const thoughtIndex = Math.abs(dateHash) % CURATED_THOUGHTS.length;
  const todayThought = CURATED_THOUGHTS[thoughtIndex];

  // Remember minimization preference for today in localStorage
  useEffect(() => {
    try {
      const storedPref = localStorage.getItem(`aegis_thought_minimized_${dateKey}`);
      if (storedPref === 'true') {
        setIsMinimized(true);
      }
    } catch {
      // ignore storage access issues
    }
  }, [dateKey]);

  const toggleMinimize = () => {
    const nextState = !isMinimized;
    setIsMinimized(nextState);
    try {
      localStorage.setItem(`aegis_thought_minimized_${dateKey}`, String(nextState));
    } catch {
      // ignore
    }
  };

  const renderIcon = () => {
    switch (todayThought.icon) {
      case 'sun':
        return <Sun className="w-5 h-5 text-amber-600 animate-spin-slow" />;
      case 'heart':
        return <Heart className="w-5 h-5 text-rose-500" />;
      case 'leaf':
        return <Leaf className="w-5 h-5 text-emerald-600" />;
      case 'coffee':
        return <Coffee className="w-5 h-5 text-amber-700" />;
      case 'sparkles':
      default:
        return <Sparkles className="w-5 h-5 text-teal-600" />;
    }
  };

  return (
    <aside
      aria-label="Thought of the Day for Patient Recovery"
      className="relative overflow-hidden rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/90 via-orange-50/40 to-teal-50/50 p-4 sm:p-5 shadow-xs transition-all duration-300"
    >
      {/* Decorative subtle ambient backdrop glow */}
      <div
        className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-amber-300/20 blur-2xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-10 -bottom-10 h-32 w-32 rounded-full bg-teal-300/15 blur-2xl"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col gap-3">
        {/* Top Header Row */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/90 shadow-2xs border border-amber-200/60">
              {renderIcon()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                  Thought of the Day
                </span>
                <span className="inline-block h-1 w-1 rounded-full bg-amber-400" />
                <span className="text-[11px] font-medium text-slate-500">
                  {formattedDisplayDate}
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-700">
                Daily encouragement for {patientName}'s recovery
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-white/80 text-amber-900 border border-amber-200/80">
              {todayThought.theme}
            </span>
            <button
              onClick={toggleMinimize}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-white/80 transition-colors"
              title={isMinimized ? 'Expand Thought of the Day' : 'Collapse Thought of the Day'}
              aria-label={isMinimized ? 'Expand Thought of the Day' : 'Collapse Thought of the Day'}
            >
              {isMinimized ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Thought Body */}
        {!isMinimized && (
          <div className="pt-1 text-slate-800 space-y-1.5 animate-in fade-in duration-200">
            <blockquote className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight leading-snug">
              “{todayThought.quote}”
            </blockquote>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
              {todayThought.reflection}
            </p>
          </div>
        )}
      </div>
    </aside>
  );
};
