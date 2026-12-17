import React, { useState, useMemo, useCallback } from 'react';
import {
  Home,
  BookOpen,
  CheckSquare,
  CalendarDays,
  Ticket,
  Scissors,
  Sun,
  Moon,
  RotateCcw,
  ArrowLeft,
  Menu,
  X,
  GraduationCap,
} from 'lucide-react';
import { useProgress } from './hooks/useProgress';
import {
  courseModules,
  examTickets,
  cheatSheetSections,
  totalLessonsCount,
  totalExercisesCount,
  totalTicketsCount,
} from './data/courseData';
import { DashboardView } from './views/DashboardView';
import { TheoryModuleView } from './views/TheoryModuleView';
import { PracticeArenaView } from './views/PracticeArenaView';
import { TicketsSimulatorView } from './views/TicketsSimulatorView';
import { CheatSheetView } from './views/CheatSheetView';
import { OrigamiCheatsView } from './views/OrigamiCheatsView';

export type AppView = 'dashboard' | 'theory' | 'practice' | 'cheatsheet' | 'tickets' | 'origami';

const NAV_ITEMS: Array<{
  id: AppView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Главная', icon: Home },
  { id: 'theory', label: 'Теория', icon: BookOpen },
  { id: 'practice', label: 'Практика', icon: CheckSquare },
  { id: 'cheatsheet', label: 'План и формулы', icon: CalendarDays },
  { id: 'tickets', label: 'Билеты', icon: Ticket },
  { id: 'origami', label: 'Шпоры (Оригами A4)', icon: Scissors },
];

export default function App() {
  const {
    progress,
    toggleLesson,
    markLessonComplete,
    markExerciseSolved,
    recordTicketResult,
    toggleTicketMastered,
    toggleTheme,
    resetProgress,
  } = useProgress();

  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [selectedModuleId, setSelectedModuleId] = useState<string>('mod3');
  const [practiceModuleFilter, setPracticeModuleFilter] = useState<string>('all');
  const [selectedTicketNumber, setSelectedTicketNumber] = useState<number>(1);
  const [randomDrawTrigger, setRandomDrawTrigger] = useState<number>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const readinessPercent = useMemo(() => {
    const lessonRatio =
      totalLessonsCount > 0 ? progress.completedLessons.length / totalLessonsCount : 0;
    const exerciseRatio =
      totalExercisesCount > 0 ? progress.solvedExercises.length / totalExercisesCount : 0;
    const ticketRatio =
      totalTicketsCount > 0 ? progress.masteredTickets.length / totalTicketsCount : 0;
    return Math.round((lessonRatio * 0.3 + exerciseRatio * 0.35 + ticketRatio * 0.35) * 100);
  }, [
    progress.completedLessons.length,
    progress.solvedExercises.length,
    progress.masteredTickets.length,
  ]);

  const navigate = useCallback((view: AppView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenModuleTheory = useCallback(
    (moduleId: string) => {
      setSelectedModuleId(moduleId);
      navigate('theory');
    },
    [navigate]
  );

  const handleOpenModulePractice = useCallback(
    (moduleId: string) => {
      setPracticeModuleFilter(moduleId);
      navigate('practice');
    },
    [navigate]
  );

  const handleOpenTicket = useCallback(
    (ticketNum: number) => {
      setSelectedTicketNumber(ticketNum);
      navigate('tickets');
    },
    [navigate]
  );

  const handleDrawRandomTicket = useCallback(() => {
    setRandomDrawTrigger((n) => n + 1);
    navigate('tickets');
  }, [navigate]);

  const handleResetConfirm = () => {
    resetProgress();
    setConfirmReset(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between px-4 py-6">
      <div>
        {/* Brand Logo (matching Экзамен+ mockup) */}
        <button
          type="button"
          onClick={() => navigate('dashboard')}
          className="group mb-7 flex w-full flex-col items-center rounded-2xl px-3 py-3 text-center transition-colors hover:bg-[#FFF5F7] dark:hover:bg-rose-500/10"
        >
          <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E13B52] text-white shadow-md shadow-[#E13B52]/25 transition-transform duration-200 group-hover:scale-105">
            <GraduationCap className="h-7 w-7" />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Экзамен<span className="text-[#E13B52]">+</span>
          </span>
          <span className="mt-1 text-[11px] font-medium leading-tight text-slate-500 dark:text-slate-400">
            Готовься. Сдавай.
            <br />
            ОИБАС-26.03 · Математика
          </span>
        </button>

        {/* Primary Navigation */}
        <nav className="space-y-1.5" aria-label="Основная навигация">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-all duration-150 ${
                  active
                    ? 'bg-[#FDECEE] font-semibold text-[#D12B44] shadow-xs dark:bg-[#E13B52]/18 dark:text-rose-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                    active
                      ? 'text-[#E13B52] dark:text-rose-400'
                      : 'text-slate-400 group-hover:text-[#E13B52] dark:text-slate-500 dark:group-hover:text-rose-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Utility Actions — NO countdown widget as requested */}
      <div className="mt-6 border-t border-slate-200/80 pt-4 dark:border-slate-800">
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium text-slate-500 transition-colors hover:bg-rose-50 hover:text-[#D12B44] dark:text-slate-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
          >
            <RotateCcw className="h-4 w-4 shrink-0" />
            <span>Сбросить прогресс</span>
          </button>
        ) : (
          <div className="rounded-xl border border-rose-200 bg-rose-50/90 p-3 dark:border-rose-500/30 dark:bg-rose-500/10">
            <p className="mb-2 text-xs font-medium text-rose-700 dark:text-rose-300">
              Обнулить весь прогресс?
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleResetConfirm}
                className="flex-1 rounded-lg bg-[#E13B52] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#C92C42]"
              >
                Сбросить
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Отмена
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F6FA] text-slate-900 transition-colors duration-200 dark:bg-[#0F1117] dark:text-slate-100">
      {/* Centered Full-HD friendly shell */}
      <div className="mx-auto flex min-h-screen max-w-[1440px]">
        {/* Desktop Sidebar */}
        <aside className="no-print sticky top-0 hidden h-screen w-[248px] shrink-0 border-r border-slate-200/80 bg-white dark:border-slate-800/90 dark:bg-[#161922] lg:block">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="no-print fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative z-10 flex h-full w-68 flex-col bg-white shadow-2xl dark:bg-[#161922]">
              <button
                type="button"
                aria-label="Закрыть меню"
                onClick={() => setMobileMenuOpen(false)}
                className="absolute right-3 top-3 rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
              {sidebarContent}
            </div>
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Clean Top Bar: Back button + Theme Toggle ONLY (no profile avatar!) */}
          <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/70 bg-[#F5F6FA]/90 px-4 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0F1117]/90 sm:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Открыть меню"
                onClick={() => setMobileMenuOpen(true)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:border-[#E13B52]/40 hover:bg-[#FFF5F7] hover:text-[#E13B52] dark:border-slate-800 dark:bg-[#161922] dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              {activeView !== 'dashboard' ? (
                <button
                  type="button"
                  onClick={() => navigate('dashboard')}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-2xs transition-all hover:border-[#E13B52]/40 hover:bg-[#FFF5F7] hover:text-[#D12B44] dark:border-slate-800 dark:bg-[#161922] dark:text-slate-200 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Назад</span>
                </button>
              ) : (
                <div className="hidden items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 sm:flex">
                  <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
                  <span>ТюмГУ Колледж ИИ · 1 курс · Преп. Н.С. Токмаков</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-full border border-slate-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-[#161922] dark:text-slate-300 sm:flex">
                <span>Готовность:</span>
                <span className="text-[#E13B52] dark:text-rose-400">{readinessPercent}%</span>
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={progress.theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
                title={progress.theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-slate-600 shadow-2xs transition-all hover:border-[#E13B52]/40 hover:bg-[#FFF5F7] hover:text-[#E13B52] dark:border-slate-800 dark:bg-[#161922] dark:text-slate-300 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
              >
                {progress.theme === 'dark' ? (
                  <Sun className="h-[18px] w-[18px]" />
                ) : (
                  <Moon className="h-[18px] w-[18px]" />
                )}
              </button>
            </div>
          </header>

          {/* View Container */}
          <main className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-6 sm:px-8 sm:py-8">
            {activeView === 'dashboard' && (
              <DashboardView
                modules={courseModules}
                progress={progress}
                readinessPercent={readinessPercent}
                totalLessons={totalLessonsCount}
                totalExercises={totalExercisesCount}
                totalTickets={totalTicketsCount}
                onNavigate={navigate}
                onOpenModuleTheory={handleOpenModuleTheory}
                onOpenModulePractice={handleOpenModulePractice}
                onOpenTicket={handleOpenTicket}
                onDrawRandomTicket={handleDrawRandomTicket}
              />
            )}

            {activeView === 'theory' && (
              <TheoryModuleView
                modules={courseModules}
                selectedModuleId={selectedModuleId}
                onSelectModule={setSelectedModuleId}
                completedLessons={progress.completedLessons}
                onToggleLesson={toggleLesson}
                onMarkLessonComplete={markLessonComplete}
                onGoToPractice={handleOpenModulePractice}
                onOpenTicket={handleOpenTicket}
              />
            )}

            {activeView === 'practice' && (
              <PracticeArenaView
                modules={courseModules}
                initialModuleFilter={practiceModuleFilter}
                solvedExercises={progress.solvedExercises}
                onSolveExercise={markExerciseSolved}
              />
            )}

            {activeView === 'tickets' && (
              <TicketsSimulatorView
                tickets={examTickets}
                modules={courseModules}
                selectedTicketNumber={selectedTicketNumber}
                onSelectTicket={setSelectedTicketNumber}
                randomDrawTrigger={randomDrawTrigger}
                masteredTickets={progress.masteredTickets}
                ticketScores={progress.ticketScores}
                onRecordTicketResult={recordTicketResult}
                onToggleTicketMastered={toggleTicketMastered}
              />
            )}

            {activeView === 'cheatsheet' && (
              <CheatSheetView
                sections={cheatSheetSections}
                modules={courseModules}
                completedLessons={progress.completedLessons}
                masteredTickets={progress.masteredTickets}
                onOpenModuleTheory={handleOpenModuleTheory}
                onOpenTicket={handleOpenTicket}
              />
            )}

            {activeView === 'origami' && <OrigamiCheatsView />}
          </main>
        </div>
      </div>
    </div>
  );
}
