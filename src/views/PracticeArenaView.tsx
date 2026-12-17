import React, { useState, useMemo, useEffect } from 'react';
import {
  CheckCircle2,
  XCircle,
  Lightbulb,
  RefreshCw,
  ArrowRight,
  ChevronDown,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import type { CourseModule, PracticeExercise } from '../types/course';
import { MathText } from '../components/MathText';
import { checkAnswer } from '../utils/answerCheck';
import {
  generateRandomTask,
  generateTaskForTicket,
  type GeneratedTicketTask,
} from '../utils/ticketGenerator';

interface PracticeArenaViewProps {
  modules: CourseModule[];
  initialModuleFilter: string;
  solvedExercises: string[];
  onSolveExercise: (exerciseId: string) => void;
}

type PracticeMode = 'generator' | 'course';

/** Circular SVG Accuracy Ring matching Mockup Screen 3 */
const AccuracyRing: React.FC<{ percent: number }> = ({ percent }) => {
  const radius = 48;
  const stroke = 10;
  const normalizedRadius = radius - stroke / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  return (
    <div className="relative mx-auto flex h-32 w-32 items-center justify-center">
      <svg className="-rotate-90 h-32 w-32" viewBox="0 0 112 112">
        <circle
          cx="56"
          cy="56"
          r={normalizedRadius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-[#F3E6EA] dark:text-slate-800"
        />
        <circle
          cx="56"
          cy="56"
          r={normalizedRadius}
          fill="transparent"
          stroke="#E13B52"
          strokeWidth={stroke}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-500"
        />
      </svg>
      <span className="absolute text-2xl font-extrabold text-slate-900 dark:text-white">
        {percent}%
      </span>
    </div>
  );
};

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const PracticeArenaView: React.FC<PracticeArenaViewProps> = ({
  modules,
  initialModuleFilter,
  solvedExercises,
  onSolveExercise,
}) => {
  const [mode, setMode] = useState<PracticeMode>('generator');
  const [moduleFilter, setModuleFilter] = useState<string>(initialModuleFilter || 'all');

  // Session stats (for the right-hand "Результат" card from mockup Screen 3)
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  // Generator state
  const [genTask, setGenTask] = useState<GeneratedTicketTask>(() =>
    generateRandomTask(initialModuleFilter)
  );
  const [genInputs, setGenInputs] = useState<string[]>([]);
  const [genFieldStatus, setGenFieldStatus] = useState<Array<'idle' | 'correct' | 'wrong'>>([]);
  const [genHintsShown, setGenHintsShown] = useState(0);
  const [genShowSolution, setGenShowSolution] = useState(false);
  const [genChecked, setGenChecked] = useState(false);
  const [genTaskNumber, setGenTaskNumber] = useState(1);

  // Course exercises state
  const allExercises = useMemo<Array<PracticeExercise & { moduleTitle: string }>>(
    () =>
      modules.flatMap((m) =>
        m.exercises.map((ex) => ({
          ...ex,
          moduleTitle: m.shortTitle,
        }))
      ),
    [modules]
  );

  const filteredExercises = useMemo(() => {
    if (moduleFilter === 'all') return allExercises;
    return allExercises.filter((ex) => ex.moduleId === moduleFilter);
  }, [allExercises, moduleFilter]);

  const [courseIdx, setCourseIdx] = useState(0);
  const [courseChoice, setCourseChoice] = useState<number | null>(null);
  const [courseInput, setCourseInput] = useState('');
  const [courseStatus, setCourseStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [courseHintsShown, setCourseHintsShown] = useState(0);
  const [courseShowSolution, setCourseShowSolution] = useState(false);

  // Live session timer
  useEffect(() => {
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Sync generator inputs when task changes
  useEffect(() => {
    setGenInputs(genTask.fields.map(() => ''));
    setGenFieldStatus(genTask.fields.map(() => 'idle'));
    setGenHintsShown(0);
    setGenShowSolution(false);
    setGenChecked(false);
  }, [genTask]);

  useEffect(() => {
    setCourseIdx(0);
    setCourseChoice(null);
    setCourseInput('');
    setCourseStatus('idle');
    setCourseHintsShown(0);
    setCourseShowSolution(false);
    if (mode === 'generator') {
      setGenTask(generateRandomTask(moduleFilter));
    }
  }, [moduleFilter]);

  const loadNewGenerated = (ticketNum?: number) => {
    const next = ticketNum ? generateTaskForTicket(ticketNum) : generateRandomTask(moduleFilter);
    setGenTask(next);
    setGenTaskNumber((n) => n + 1);
  };

  const handleCheckGenerated = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const statuses = genTask.fields.map((f, i) =>
      checkAnswer(genInputs[i] ?? '', f.acceptedAnswers, f.numericTolerance) ? 'correct' : 'wrong'
    );
    setGenFieldStatus(statuses);
    const allOk = statuses.every((s) => s === 'correct');
    if (!genChecked) {
      if (allOk) setCorrectCount((c) => c + 1);
      else setWrongCount((w) => w + 1);
    }
    setGenChecked(true);
  };

  const currentCourseEx = filteredExercises[courseIdx] ?? filteredExercises[0];

  const handleCheckCourse = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentCourseEx) return;
    let ok = false;
    if (currentCourseEx.type === 'choice') {
      if (courseChoice === null) return;
      ok = courseChoice === currentCourseEx.correctIndex;
    } else {
      ok = checkAnswer(
        courseInput,
        currentCourseEx.acceptedAnswers ?? [],
        currentCourseEx.numericTolerance
      );
    }
    if (courseStatus === 'idle') {
      if (ok) setCorrectCount((c) => c + 1);
      else setWrongCount((w) => w + 1);
    }
    setCourseStatus(ok ? 'correct' : 'wrong');
    if (ok) onSolveExercise(currentCourseEx.id);
  };

  const handleNextCourse = () => {
    setCourseIdx((i) => (i + 1) % filteredExercises.length);
    setCourseChoice(null);
    setCourseInput('');
    setCourseStatus('idle');
    setCourseHintsShown(0);
    setCourseShowSolution(false);
  };

  const totalAttempts = correctCount + wrongCount;
  const accuracyPct = totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Top Header + Topic Select (exact mockup Screen 3 header) */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Практика
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Решай задания с красивыми числами (без калькулятора!) и проверяй свои знания
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 lg:flex-nowrap shrink-0">
          {/* Mode Segmented Toggle */}
          <div className="inline-flex rounded-xl border border-slate-200/90 bg-white p-1 shadow-2xs dark:border-slate-800 dark:bg-[#171A23]">
            <button
              type="button"
              onClick={() => setMode('generator')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                mode === 'generator'
                  ? 'bg-[#E13B52] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Генератор по билетам</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('course')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                mode === 'course'
                  ? 'bg-[#E13B52] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Задачи курса ({allExercises.length})</span>
            </button>
          </div>

          {/* Topic Select Dropdown (mockup Screen 3 top-right) */}
          <div className="relative">
            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              aria-label="Фильтр по теме"
              className="appearance-none rounded-xl border border-slate-200/90 bg-white py-2 pl-3.5 pr-9 text-sm font-medium text-slate-700 shadow-2xs outline-none transition-colors hover:border-[#E13B52]/40 focus:border-[#E13B52] dark:border-slate-800 dark:bg-[#171A23] dark:text-slate-200"
            >
              <option value="all">Все темы</option>
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.number}. {m.shortTitle}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>
        </div>
      </div>

      {/* Main 2-column Layout matching Mockup Screen 3 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Task Workspace Card */}
        <div className="space-y-4 lg:col-span-8">
          {mode === 'generator' ? (
            <div className="card-surface rounded-3xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-[#171A23] sm:p-7">
              {/* Card Header */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5 lg:flex-nowrap shrink-0">
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                    Задание №{genTaskNumber}
                  </h2>
                  <span className="rounded-lg bg-[#FDECEE] px-2.5 py-1 text-xs font-bold text-[#D12B44] dark:bg-rose-500/15 dark:text-rose-300">
                    По образцу Билета №{genTask.ticketNumber}
                  </span>
                  <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    Счёт в уме
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => loadNewGenerated(genTask.ticketNumber)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#E13B52]/40 hover:bg-[#FFF5F7] hover:text-[#D12B44] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-rose-500/40 dark:hover:text-rose-300"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Новые числа</span>
                </button>
              </div>

              {/* Prompt */}
              <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50/75 p-5 text-[15px] leading-relaxed text-slate-900 dark:border-slate-800 dark:bg-[#12151E] dark:text-slate-100">
                <MathText text={genTask.prompt} />
              </div>

              {/* Answer Form */}
              <form onSubmit={handleCheckGenerated} className="mt-5 space-y-3.5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {genTask.fields.map((field, idx) => {
                    const st = genFieldStatus[idx] ?? 'idle';
                    return (
                      <label key={idx} className="block">
                        <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                          <MathText text={field.label} />
                        </span>
                        <div className="relative">
                          <input
                            type="text"
                            value={genInputs[idx] ?? ''}
                            onChange={(e) => {
                              const next = [...genInputs];
                              next[idx] = e.target.value;
                              setGenInputs(next);
                              if (genFieldStatus[idx] !== 'idle') {
                                const ns = [...genFieldStatus];
                                ns[idx] = 'idle';
                                setGenFieldStatus(ns);
                              }
                            }}
                            placeholder={field.placeholder}
                            className={`w-full rounded-xl border px-4 py-3 pr-10 text-sm font-medium outline-none transition-all ${
                              st === 'correct'
                                ? 'border-emerald-500 bg-emerald-50/60 text-emerald-950 dark:bg-emerald-500/15 dark:text-emerald-100'
                                : st === 'wrong'
                                  ? 'border-rose-500 bg-rose-50/60 text-rose-950 dark:bg-rose-500/15 dark:text-rose-100'
                                  : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300 focus:border-[#E13B52] focus:ring-2 focus:ring-[#E13B52]/15 dark:border-slate-700 dark:bg-[#12151E] dark:text-white'
                            }`}
                          />
                          {st === 'correct' && (
                            <CheckCircle2 className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-emerald-500" />
                          )}
                          {st === 'wrong' && (
                            <XCircle className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-rose-500" />
                          )}
                        </div>
                      </label>
                    );
                  })}
                </div>

                {/* Primary Crimson CTA Button (exact mockup Screen 3 button) */}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#E13B52] py-3.5 text-sm font-bold text-white shadow-sm shadow-[#E13B52]/25 transition-all hover:bg-[#C92C42] active:scale-[0.99]"
                >
                  Проверить ответ
                </button>
              </form>

              {/* Result Feedback Banner */}
              {genChecked && (
                <div
                  className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${
                    genFieldStatus.every((s) => s === 'correct')
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200'
                      : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    {genFieldStatus.every((s) => s === 'correct') ? (
                      <>
                        <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                        <span>Отлично! Всё решено верно!</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-5 w-5 text-rose-500" />
                        <span>Есть ошибка — открой подсказку или пошаговое решение ниже.</span>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => loadNewGenerated()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-slate-800 shadow-2xs transition-colors hover:bg-[#E13B52] hover:text-white dark:bg-slate-800 dark:text-white dark:hover:bg-[#E13B52]"
                  >
                    <span>Следующее задание</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {/* Hints & Solution Controls */}
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                {genHintsShown < genTask.hints.length && (
                  <button
                    type="button"
                    onClick={() => setGenHintsShown((n) => n + 1)}
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#E13B52]/40 hover:bg-[#FFF5F7] hover:text-[#D12B44] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    Подсказка ({genHintsShown}/{genTask.hints.length})
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setGenShowSolution((s) => !s)}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#E13B52]/40 hover:bg-[#FFF5F7] hover:text-[#D12B44] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {genShowSolution ? 'Скрыть решение' : 'Показать пошаговое решение'}
                </button>
                <button
                  type="button"
                  onClick={() => loadNewGenerated()}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <span>Другая случайная задача</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Progressive Hints */}
              {genHintsShown > 0 && (
                <div className="mt-4 space-y-2">
                  {genTask.hints.slice(0, genHintsShown).map((h, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 text-sm text-amber-950 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-100"
                    >
                      <strong className="mr-1.5 text-amber-700 dark:text-amber-300">
                        Подсказка {i + 1}:
                      </strong>
                      <MathText text={h} />
                    </div>
                  ))}
                </div>
              )}

              {/* Step-by-step Solution */}
              {genShowSolution && (
                <div className="mt-4 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#12151E]">
                  <div className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#E13B52]">
                    Пошаговое решение
                  </div>
                  <ol className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                    {genTask.solutionSteps.map((st, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FDECEE] text-[11px] font-bold text-[#D12B44] dark:bg-rose-500/20 dark:text-rose-300">
                          {idx + 1}
                        </span>
                        <MathText text={st} />
                      </li>
                    ))}
                  </ol>
                  <div className="mt-3 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm font-semibold text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200">
                    Ответ: <MathText text={genTask.finalAnswer} />
                  </div>
                </div>
              )}

              {/* Bottom Tip Card (exact mockup Screen 3 blue-tinted tip box!) */}
              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-indigo-100 bg-[#F1F4FD] px-4 py-3.5 text-sm text-slate-700 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-slate-200">
                <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                <div>
                  <strong className="font-semibold text-slate-900 dark:text-white">Совет: </strong>
                  <MathText text={genTask.tip} />
                </div>
              </div>
            </div>
          ) : (
            /* Course Static Exercises Mode */
            currentCourseEx && (
              <div className="card-surface rounded-3xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-[#171A23] sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5 lg:flex-nowrap shrink-0">
                    <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                      Задание №{courseIdx + 1}
                    </h2>
                    <span className="rounded-lg bg-[#FDECEE] px-2.5 py-1 text-xs font-bold text-[#D12B44] dark:bg-rose-500/15 dark:text-rose-300">
                      {currentCourseEx.moduleTitle}
                    </span>
                    {currentCourseEx.sourceTag && (
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {currentCourseEx.sourceTag}
                      </span>
                    )}
                  </div>
                  <span className="rounded-xl bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    Решено: {solvedExercises.length} / {allExercises.length}
                  </span>
                </div>

                <div className="mt-4 text-sm font-semibold text-slate-500 dark:text-slate-400">
                  <MathText text={currentCourseEx.title} />
                </div>
                <div className="mt-2 rounded-2xl border border-slate-100 bg-slate-50/75 p-5 text-[15px] leading-relaxed text-slate-900 dark:border-slate-800 dark:bg-[#12151E] dark:text-slate-100">
                  <MathText text={currentCourseEx.prompt} />
                </div>

                <form onSubmit={handleCheckCourse} className="mt-5 space-y-3">
                  {currentCourseEx.type === 'choice' && currentCourseEx.options ? (
                    <div className="space-y-2.5">
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Выберите правильный ответ:
                      </p>
                      {currentCourseEx.options.map((opt, idx) => {
                        const selected = courseChoice === idx;
                        const isRight =
                          courseStatus !== 'idle' && idx === currentCourseEx.correctIndex;
                        const isWrongPick =
                          courseStatus === 'wrong' && selected && idx !== currentCourseEx.correctIndex;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setCourseChoice(idx);
                              if (courseStatus !== 'idle') setCourseStatus('idle');
                            }}
                            className={`flex w-full items-center gap-3.5 rounded-xl border px-4 py-3.5 text-left text-sm transition-all ${
                              isRight
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-950 dark:bg-emerald-500/15 dark:text-emerald-100'
                                : isWrongPick
                                  ? 'border-rose-500 bg-rose-50 text-rose-950 dark:bg-rose-500/15 dark:text-rose-100'
                                  : selected
                                    ? 'border-[#E13B52] bg-[#FFF5F7] text-slate-900 dark:bg-rose-500/15 dark:text-white'
                                    : 'border-slate-200 bg-white text-slate-700 hover:border-[#E13B52]/45 hover:bg-[#FFF9FA] dark:border-slate-700 dark:bg-[#12151E] dark:text-slate-200 dark:hover:border-rose-500/45 dark:hover:bg-rose-500/10'
                            }`}
                          >
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                                selected
                                  ? 'border-[#E13B52] bg-[#E13B52]'
                                  : 'border-slate-300 dark:border-slate-600'
                              }`}
                            >
                              {selected && <span className="h-2 w-2 rounded-full bg-white" />}
                            </span>
                            <MathText text={opt} />
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div>
                      <input
                        type="text"
                        value={courseInput}
                        onChange={(e) => {
                          setCourseInput(e.target.value);
                          if (courseStatus !== 'idle') setCourseStatus('idle');
                        }}
                        placeholder={currentCourseEx.inputPlaceholder ?? 'Введите ответ...'}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none transition-all focus:border-[#E13B52] focus:ring-2 focus:ring-[#E13B52]/15 dark:border-slate-700 dark:bg-[#12151E] dark:text-white"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#E13B52] py-3.5 text-sm font-bold text-white shadow-sm shadow-[#E13B52]/25 transition-all hover:bg-[#C92C42]"
                  >
                    Проверить ответ
                  </button>
                </form>

                {courseStatus !== 'idle' && (
                  <div
                    className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-sm font-semibold ${
                      courseStatus === 'correct'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200'
                        : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200'
                    }`}
                  >
                    <span>
                      {courseStatus === 'correct'
                        ? 'Верно! Задача зачтена в прогресс.'
                        : 'Неверно — попробуй ещё раз или посмотри разбор.'}
                    </span>
                    <button
                      type="button"
                      onClick={handleNextCourse}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-slate-800 shadow-2xs transition-colors hover:bg-[#E13B52] hover:text-white dark:bg-slate-800 dark:text-white"
                    >
                      <span>Следующее задание</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  {courseHintsShown < currentCourseEx.hints.length && (
                    <button
                      type="button"
                      onClick={() => setCourseHintsShown((n) => n + 1)}
                      className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#E13B52]/40 hover:bg-[#FFF5F7] hover:text-[#D12B44] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      Подсказка ({courseHintsShown}/{currentCourseEx.hints.length})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setCourseShowSolution((s) => !s)}
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#E13B52]/40 hover:bg-[#FFF5F7] hover:text-[#D12B44] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {courseShowSolution ? 'Скрыть решение' : 'Показать решение'}
                  </button>
                  <button
                    type="button"
                    onClick={handleNextCourse}
                    className="ml-auto inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                  >
                    <span>Пропустить →</span>
                  </button>
                </div>

                {courseHintsShown > 0 && (
                  <div className="mt-4 space-y-2">
                    {currentCourseEx.hints.slice(0, courseHintsShown).map((h, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 text-sm text-amber-950 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-100"
                      >
                        <strong>Подсказка {i + 1}: </strong>
                        <MathText text={h} />
                      </div>
                    ))}
                  </div>
                )}

                {courseShowSolution && (
                  <div className="mt-4 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#12151E]">
                    <div className="mb-2 text-xs font-bold uppercase tracking-wider text-[#E13B52]">
                      Решение
                    </div>
                    <ol className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                      {currentCourseEx.solutionSteps.map((st, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FDECEE] text-[11px] font-bold text-[#D12B44] dark:bg-rose-500/20 dark:text-rose-300">
                            {i + 1}
                          </span>
                          <MathText text={st} />
                        </li>
                      ))}
                    </ol>
                    <div className="mt-3 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm font-semibold text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200">
                      Ответ: <MathText text={currentCourseEx.finalAnswerDisplay} />
                    </div>
                  </div>
                )}

                <div className="mt-5 flex items-start gap-3 rounded-2xl border border-indigo-100 bg-[#F1F4FD] px-4 py-3.5 text-sm text-slate-700 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-slate-200">
                  <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                  <span>
                    <strong className="font-semibold text-slate-900 dark:text-white">Совет: </strong>
                    внимательно проверяй знаки и не стесняйся переключиться в «Генератор по
                    билетам», чтобы прогнать похожие задачи на свежих числах.
                  </span>
                </div>
              </div>
            )
          )}
        </div>

        {/* Right Column: "Результат" Card + Ticket Generator Quick Picker (exact mockup Screen 3!) */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="card-surface rounded-3xl border border-slate-200/80 bg-white p-6 text-center dark:border-slate-800 dark:bg-[#171A23]">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Результат</h3>
            <div className="my-5">
              <AccuracyRing percent={accuracyPct} />
            </div>
            <div className="space-y-2 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
              <div className="flex items-center justify-between px-2">
                <span className="text-slate-500 dark:text-slate-400">Правильно:</span>
                <strong className="font-bold text-emerald-600 dark:text-emerald-400">
                  {correctCount}
                </strong>
              </div>
              <div className="flex items-center justify-between px-2">
                <span className="text-slate-500 dark:text-slate-400">Неправильно:</span>
                <strong className="font-bold text-[#E13B52] dark:text-rose-400">{wrongCount}</strong>
              </div>
              <div className="flex items-center justify-between px-2">
                <span className="text-slate-500 dark:text-slate-400">Время:</span>
                <strong className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                  {formatTimer(elapsedSec)}
                </strong>
              </div>
            </div>
          </div>

          {/* Quick Ticket Picker for Generator Mode */}
          {mode === 'generator' && (
            <div className="card-surface rounded-3xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-[#171A23]">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Генератор по номеру билета
                </h3>
                <span className="text-[11px] font-semibold text-slate-400">1–25</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {Array.from({ length: 25 }, (_, i) => i + 1).map((num) => {
                  const active = genTask.ticketNumber === num;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => loadNewGenerated(num)}
                      className={`h-9 rounded-xl text-xs font-bold transition-all ${
                        active
                          ? 'bg-[#E13B52] text-white shadow-xs'
                          : 'border border-slate-200/80 bg-slate-50 text-slate-700 hover:border-[#E13B52]/45 hover:bg-[#FFF5F7] hover:text-[#D12B44] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:border-rose-500/45 dark:hover:text-rose-300'
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
