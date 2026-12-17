import React from 'react';
import {
  BookOpen,
  CheckSquare,
  CalendarDays,
  Ticket,
  ArrowRight,
  Sparkles,
  Shuffle,
  CheckCircle2,
} from 'lucide-react';
import type { CourseModule, UserProgress } from '../types/course';
import type { AppView } from '../App';

interface DashboardViewProps {
  modules: CourseModule[];
  progress: UserProgress;
  readinessPercent: number;
  totalLessons: number;
  totalExercises: number;
  totalTickets: number;
  onNavigate: (view: AppView) => void;
  onOpenModuleTheory: (moduleId: string) => void;
  onOpenModulePractice: (moduleId: string) => void;
  onOpenTicket: (ticketNum: number) => void;
  onDrawRandomTicket: () => void;
}

/** Crisp custom SVG hero illustration matching the graduation cap & books aesthetic */
const HeroIllustration: React.FC = () => (
  <svg
    viewBox="0 0 260 190"
    className="h-40 w-56 shrink-0 select-none drop-shadow-md sm:h-44 sm:w-60"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="bookRed" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F0475F" />
        <stop offset="100%" stopColor="#C8233C" />
      </linearGradient>
      <linearGradient id="capTop" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3B4254" />
        <stop offset="100%" stopColor="#1E222E" />
      </linearGradient>
      <linearGradient id="badgeGlass" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
        <stop offset="100%" stopColor="#FDE8EC" stopOpacity="0.85" />
      </linearGradient>
    </defs>

    {/* Soft shadow under stack */}
    <ellipse cx="122" cy="168" rx="88" ry="12" fill="#E13B52" fillOpacity="0.12" />

    {/* Bottom white book */}
    <g transform="translate(38, 124)">
      <path d="M12 18 L92 0 L166 16 L88 36 Z" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
      <path d="M12 18 L88 36 L88 48 L12 30 Z" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.2" />
      <path d="M88 36 L166 16 L166 28 L88 48 Z" fill="#E2E8F0" />
    </g>

    {/* Top red book */}
    <g transform="translate(46, 94)">
      <path d="M10 18 L86 0 L158 16 L82 36 Z" fill="url(#bookRed)" />
      <path d="M10 18 L82 36 L82 49 L10 31 Z" fill="#B91C36" />
      <path d="M82 36 L158 16 L158 29 L82 49 Z" fill="#FFF1F3" stroke="#F43F5E" strokeWidth="1" />
    </g>

    {/* Graduation cap */}
    <g transform="translate(52, 22)">
      {/* Cap base */}
      <path d="M36 44 L36 66 C36 74 106 74 106 66 L106 44 Z" fill="#252A38" />
      {/* Diamond top */}
      <path d="M71 10 L144 36 L71 62 L-2 36 Z" fill="url(#capTop)" />
      {/* Center button */}
      <circle cx="71" cy="36" r="4" fill="#E13B52" />
      {/* Tassel */}
      <path d="M71 36 Q112 42 118 68 L118 96" fill="none" stroke="#E13B52" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="113" y="92" width="10" height="18" rx="4" fill="#E13B52" />
    </g>

    {/* Floating checkmark glass badge */}
    <g transform="translate(182, 92)">
      <rect
        x="0"
        y="0"
        width="54"
        height="54"
        rx="16"
        fill="url(#badgeGlass)"
        stroke="#F8B4C0"
        strokeWidth="1.5"
      />
      <path
        d="M16 28 L24 36 L39 19"
        fill="none"
        stroke="#E13B52"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  </svg>
);

export const DashboardView: React.FC<DashboardViewProps> = ({
  modules,
  progress,
  readinessPercent,
  totalLessons,
  totalExercises,
  totalTickets,
  onNavigate,
  onOpenModuleTheory,
  onOpenModulePractice,
  onOpenTicket,
  onDrawRandomTicket,
}) => {
  const quickCards: Array<{
    title: string;
    subtitle: string;
    badge: string;
    icon: React.ComponentType<{ className?: string }>;
    onClick: () => void;
  }> = [
    {
      title: 'Теория',
      subtitle: 'Изучи все 8 тем с нуля: векторы, базис, матрицы и матан',
      badge: `${progress.completedLessons.length} / ${totalLessons} уроков`,
      icon: BookOpen,
      onClick: () => onNavigate('theory'),
    },
    {
      title: 'Практика',
      subtitle: 'Решай задания и генерируй свежие числа без калькулятора',
      badge: `${progress.solvedExercises.length} / ${totalExercises} задач`,
      icon: CheckSquare,
      onClick: () => onNavigate('practice'),
    },
    {
      title: 'Шпоры (Оригами A4)',
      subtitle: '2 готовые карманные книжки-оригами на печать со всеми 25 билетами',
      badge: '2 листа A4',
      icon: CalendarDays,
      onClick: () => onNavigate('origami'),
    },
    {
      title: 'Реальные билеты',
      subtitle: 'Все 25 билетов ОИБАС-26.03 + генератор вариантов',
      badge: `${progress.masteredTickets.length} / ${totalTickets} сдано`,
      icon: Ticket,
      onClick: () => onNavigate('tickets'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Main Hero Panel (Mockup Screen 1) */}
      <section className="hero-gradient card-surface relative overflow-hidden rounded-3xl border border-rose-200/70 p-6 dark:border-rose-500/20 sm:p-8 lg:p-9">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl">
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-[#D12B44] shadow-2xs dark:bg-rose-500/15 dark:text-rose-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Подготовка к дифференцированному зачёту</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Добро пожаловать!
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              Твоя цель ближе, чем кажется. Проходи теорию с абсолютного нуля, набивай руку в
              генераторе задач (считаются в уме!) и закрывай все 25 билетов.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenModuleTheory('mod3')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#E13B52] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#E13B52]/25 transition-all hover:bg-[#C92C42] hover:shadow-lg hover:shadow-[#E13B52]/30 active:scale-[0.99]"
              >
                <span>Начать с нуля: Векторы и базис</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onDrawRandomTicket}
                className="inline-flex items-center gap-2 rounded-xl border border-rose-200/90 bg-white/90 px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-2xs transition-all hover:border-[#E13B52]/50 hover:bg-white hover:text-[#D12B44] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:hover:border-rose-500/50 dark:hover:text-rose-300"
              >
                <Shuffle className="h-4 w-4 text-[#E13B52]" />
                <span>Тянуть случайный билет</span>
              </button>
            </div>
          </div>

          <div className="hidden md:block">
            <HeroIllustration />
          </div>
        </div>

        {/* 2x2 Primary Navigation Cards inside Hero Flow (matching mockup Screen 1) */}
        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {quickCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.title}
                type="button"
                onClick={card.onClick}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-[#E13B52]/45 hover:bg-[#FFF9FA] hover:shadow-md dark:border-slate-800 dark:bg-[#171A23] dark:hover:border-rose-500/45 dark:hover:bg-[#1E212D]"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E13B52] text-white shadow-sm shadow-[#E13B52]/20 transition-transform duration-150 group-hover:scale-105">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold text-slate-900 transition-colors group-hover:text-[#D12B44] dark:text-white dark:group-hover:text-rose-300">
                        {card.title}
                      </h2>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {card.badge}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400 sm:text-sm">
                      {card.subtitle}
                    </p>
                  </div>
                </div>

                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FDECEE] text-[#E13B52] transition-all duration-150 group-hover:translate-x-0.5 group-hover:bg-[#E13B52] group-hover:text-white dark:bg-rose-500/15 dark:text-rose-400 dark:group-hover:bg-[#E13B52] dark:group-hover:text-white">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Progress Bar Card (exact mockup Screen 1 bottom bar) */}
      <section className="card-surface rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-[#171A23]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Твой прогресс</h2>
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>
              Теория:{' '}
              <strong className="text-slate-900 dark:text-white">
                {progress.completedLessons.length}/{totalLessons}
              </strong>
            </span>
            <span>
              Практика:{' '}
              <strong className="text-slate-900 dark:text-white">
                {progress.solvedExercises.length}/{totalExercises}
              </strong>
            </span>
            <span>
              Билеты:{' '}
              <strong className="text-slate-900 dark:text-white">
                {progress.masteredTickets.length}/{totalTickets}
              </strong>
            </span>
          </div>
        </div>

        <div className="mt-3.5 flex items-center gap-4">
          <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#E13B52] to-[#F43F5E] transition-all duration-500"
              style={{ width: `${Math.max(readinessPercent, 2)}%` }}
            />
          </div>
          <span className="min-w-[46px] text-right text-lg font-extrabold text-slate-900 dark:text-white">
            {readinessPercent}%
          </span>
        </div>
      </section>

      {/* 8 Modules Quick Access Grid */}
      <section>
        <div className="mb-3.5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Темы курса (от нуля до экзамена)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Выбирай любой раздел — рядом сразу указаны билеты, которые он закрывает
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {modules.map((mod) => {
            const doneCount = mod.lessons.filter((l) =>
              progress.completedLessons.includes(l.id)
            ).length;
            const modPct = Math.round((doneCount / mod.lessons.length) * 100);
            const allDone = doneCount === mod.lessons.length;

            return (
              <div
                key={mod.id}
                className="card-surface group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 transition-all duration-150 hover:border-[#E13B52]/40 hover:shadow-md dark:border-slate-800 dark:bg-[#171A23] dark:hover:border-rose-500/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-7 items-center rounded-lg bg-[#FDECEE] px-2.5 text-xs font-bold text-[#D12B44] dark:bg-rose-500/15 dark:text-rose-300">
                      Модуль {mod.number}
                    </span>
                    {allDone ? (
                      <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
                    ) : (
                      <span className="text-xs font-medium text-slate-400">
                        ~{mod.estimatedMinutes} мин
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 text-sm font-bold leading-snug text-slate-900 dark:text-white">
                    {mod.shortTitle}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {mod.subtitle}
                  </p>

                  {/* Ticket pills */}
                  <div className="mt-3 flex flex-wrap gap-1">
                    {mod.ticketNumbers.map((tn) => {
                      const mastered = progress.masteredTickets.includes(tn);
                      return (
                        <button
                          key={tn}
                          type="button"
                          onClick={() => onOpenTicket(tn)}
                          className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                            mastered
                              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300'
                              : 'bg-slate-100 text-slate-600 hover:bg-[#FDECEE] hover:text-[#D12B44] dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-rose-500/20 dark:hover:text-rose-300'
                          }`}
                        >
                          Билет {tn}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="mb-2.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-[#E13B52] transition-all"
                        style={{ width: `${modPct}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {doneCount}/{mod.lessons.length}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenModuleTheory(mod.id)}
                      className="flex-1 rounded-lg bg-[#FDECEE] px-3 py-1.5 text-xs font-semibold text-[#D12B44] transition-colors hover:bg-[#E13B52] hover:text-white dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-[#E13B52] dark:hover:text-white"
                    >
                      Теория
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenModulePractice(mod.id)}
                      className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#E13B52]/40 hover:bg-[#FFF5F7] hover:text-[#D12B44] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
                    >
                      Практика
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
