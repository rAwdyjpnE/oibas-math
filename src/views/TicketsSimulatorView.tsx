import React, { useState, useMemo, useEffect } from 'react';
import {
  FileText,
  Check,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Shuffle,
  Eye,
  EyeOff,
  ChevronDown,
  ArrowRight,
  Clock,
  Sparkles,
} from 'lucide-react';
import type { CourseModule, ExamTicket } from '../types/course';
import { MathText, MathFormula } from '../components/MathText';
import { checkAnswer } from '../utils/answerCheck';
import { generateTaskForTicket, type GeneratedTicketTask } from '../utils/ticketGenerator';

interface TicketsSimulatorViewProps {
  tickets: ExamTicket[];
  modules: CourseModule[];
  selectedTicketNumber: number;
  onSelectTicket: (num: number) => void;
  randomDrawTrigger: number;
  masteredTickets: number[];
  ticketScores: Record<number, number>;
  onRecordTicketResult: (ticketNum: number, grade: number) => void;
  onToggleTicketMastered: (ticketNum: number) => void;
}

export const TicketsSimulatorView: React.FC<TicketsSimulatorViewProps> = ({
  tickets,
  modules,
  selectedTicketNumber,
  onSelectTicket,
  randomDrawTrigger,
  masteredTickets,
  ticketScores,
  onRecordTicketResult,
}) => {
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  const [useGeneratedVariant, setUseGeneratedVariant] = useState<boolean>(false);
  const [generatedVariant, setGeneratedVariant] = useState<GeneratedTicketTask | null>(null);

  const [showOralScript, setShowOralScript] = useState<boolean>(false);
  const [checkedTheoryItems, setCheckedTheoryItems] = useState<number[]>([]);
  const [fieldValues, setFieldValues] = useState<string[]>([]);
  const [fieldStatuses, setFieldStatuses] = useState<Array<'idle' | 'correct' | 'wrong'>>([]);
  const [hintsShown, setHintsShown] = useState<number>(0);
  const [showSolution, setShowSolution] = useState<boolean>(false);
  const [savedBanner, setSavedBanner] = useState<number | null>(null);

  // Exam timer (optional toggle)
  const [timerActive, setTimerActive] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(20 * 60);

  const filteredTickets = useMemo(() => {
    if (moduleFilter === 'all') return tickets;
    return tickets.filter((t) => t.moduleId === moduleFilter);
  }, [tickets, moduleFilter]);

  const activeTicket = useMemo(
    () => tickets.find((t) => t.number === selectedTicketNumber) ?? tickets[0],
    [tickets, selectedTicketNumber]
  );

  // Handle random ticket draw trigger from Home or button
  const drawRandomTicket = () => {
    const unmastered = tickets.filter((t) => !masteredTickets.includes(t.number));
    const pool = unmastered.length > 0 ? unmastered : tickets;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    onSelectTicket(picked.number);
  };

  useEffect(() => {
    if (randomDrawTrigger > 0) {
      drawRandomTicket();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [randomDrawTrigger]);

  // Reset per-ticket interactive states when ticket or variant changes
  const activeFields = useGeneratedVariant && generatedVariant
    ? generatedVariant.fields
    : activeTicket.question2.fields;

  useEffect(() => {
    setUseGeneratedVariant(false);
    setGeneratedVariant(null);
    setShowOralScript(false);
    setCheckedTheoryItems([]);
    setFieldValues(activeTicket.question2.fields.map(() => ''));
    setFieldStatuses(activeTicket.question2.fields.map(() => 'idle'));
    setHintsShown(0);
    setShowSolution(false);
    setSavedBanner(null);
  }, [activeTicket.number]);

  useEffect(() => {
    if (useGeneratedVariant && generatedVariant) {
      setFieldValues(generatedVariant.fields.map(() => ''));
      setFieldStatuses(generatedVariant.fields.map(() => 'idle'));
      setHintsShown(0);
      setShowSolution(false);
    } else if (!useGeneratedVariant) {
      setFieldValues(activeTicket.question2.fields.map(() => ''));
      setFieldStatuses(activeTicket.question2.fields.map(() => 'idle'));
      setHintsShown(0);
      setShowSolution(false);
    }
  }, [useGeneratedVariant, generatedVariant, activeTicket.question2.fields]);

  useEffect(() => {
    if (!timerActive) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerActive]);

  const handleGenerateFreshNumbers = () => {
    const fresh = generateTaskForTicket(activeTicket.number);
    setGeneratedVariant(fresh);
    setUseGeneratedVariant(true);
  };

  const handleCheckAnswers = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const nextStatuses = activeFields.map((f, idx) =>
      checkAnswer(fieldValues[idx] ?? '', f.acceptedAnswers, f.numericTolerance)
        ? 'correct'
        : 'wrong'
    );
    setFieldStatuses(nextStatuses);
  };

  const allQ2Correct =
    fieldStatuses.length > 0 && fieldStatuses.every((s) => s === 'correct');
  const theoryRatio =
    activeTicket.question1.selfCheckItems.length > 0
      ? checkedTheoryItems.length / activeTicket.question1.selfCheckItems.length
      : 0;

  const suggestedGrade = useMemo(() => {
    if (allQ2Correct && theoryRatio >= 0.75) return 5;
    if (allQ2Correct || (theoryRatio >= 0.75 && fieldStatuses.some((s) => s === 'correct')))
      return 4;
    if (theoryRatio >= 0.5 || fieldStatuses.some((s) => s === 'correct')) return 3;
    return 2;
  }, [allQ2Correct, theoryRatio, fieldStatuses]);

  const handleSaveGrade = (grade: number) => {
    onRecordTicketResult(activeTicket.number, grade);
    setSavedBanner(grade);
  };

  const handleNextTicket = () => {
    const nextNum = activeTicket.number < 25 ? activeTicket.number + 1 : 1;
    onSelectTicket(nextNum);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activePrompt =
    useGeneratedVariant && generatedVariant
      ? generatedVariant.prompt
      : activeTicket.question2.formattedPrompt;
  const activeHints =
    useGeneratedVariant && generatedVariant
      ? generatedVariant.hints
      : activeTicket.question2.hints;
  const activeSteps =
    useGeneratedVariant && generatedVariant
      ? generatedVariant.solutionSteps
      : activeTicket.question2.solutionSteps;
  const activeFinal =
    useGeneratedVariant && generatedVariant
      ? generatedVariant.finalAnswer
      : activeTicket.question2.finalAnswer;

  return (
    <div className="space-y-6">
      {/* Header Row (matching Mockup Screen 4!) */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Реальные билеты
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Все 25 билетов ОИБАС-26.03 — оригиналы из PDF + генератор вариантов с простыми числами
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 lg:flex-nowrap shrink-0">
          {/* Random Ticket Button */}
          <button
            type="button"
            onClick={drawRandomTicket}
            className="inline-flex items-center gap-2 rounded-xl bg-[#E13B52] px-4 py-2 text-xs font-bold text-white shadow-sm shadow-[#E13B52]/25 transition-all hover:bg-[#C92C42]"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>Тянуть случайный</span>
          </button>

          {/* Timer Toggle */}
          <button
            type="button"
            onClick={() => setTimerActive((t) => !t)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
              timerActive
                ? 'border-[#E13B52]/50 bg-[#FDECEE] text-[#D12B44] dark:bg-rose-500/15 dark:text-rose-300'
                : 'border-slate-200 bg-white text-slate-700 hover:border-[#E13B52]/40 hover:bg-[#FFF5F7] dark:border-slate-800 dark:bg-[#171A23] dark:text-slate-200'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            <span className="font-mono">
              {String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:
              {String(secondsLeft % 60).padStart(2, '0')}
            </span>
          </button>

          {/* Module Filter Dropdown */}
          <div className="relative">
            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              aria-label="Фильтр билетов по модулю"
              className="appearance-none rounded-xl border border-slate-200/90 bg-white py-2 pl-3.5 pr-9 text-xs font-semibold text-slate-700 shadow-2xs outline-none transition-colors hover:border-[#E13B52]/40 focus:border-[#E13B52] dark:border-slate-800 dark:bg-[#171A23] dark:text-slate-200"
            >
              <option value="all">Все 25 билетов</option>
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  Модуль {m.number}: {m.shortTitle}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>
        </div>
      </div>

      {/* Split Master-Detail Panel (exact Mockup Screen 4 layout!) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Scrollable Ticket List */}
        <aside className="lg:col-span-4">
          <div className="card-surface rounded-3xl border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-[#171A23]">
            <div className="mb-2 flex items-center justify-between px-2.5 pt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>Список билетов</span>
              <span className="text-[#E13B52]">
                Сдано {masteredTickets.length} / {tickets.length}
              </span>
            </div>

            <div className="max-h-[680px] space-y-1.5 overflow-y-auto pr-1">
              {filteredTickets.map((t) => {
                const isSelected = t.number === activeTicket.number;
                const isMastered = masteredTickets.includes(t.number);
                const bestScore = ticketScores[t.number];

                return (
                  <button
                    key={t.number}
                    type="button"
                    onClick={() => onSelectTicket(t.number)}
                    className={`group flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left transition-all duration-150 ${
                      isSelected
                        ? 'border-[#E13B52]/35 bg-[#FDECEE] shadow-2xs dark:border-rose-500/35 dark:bg-rose-500/18'
                        : 'border-transparent bg-transparent hover:border-[#E13B52]/25 hover:bg-[#FFF6F7] dark:hover:border-rose-500/25 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                          isSelected
                            ? 'bg-[#E13B52] text-white'
                            : 'bg-slate-100 text-slate-500 group-hover:bg-[#FDECEE] group-hover:text-[#E13B52] dark:bg-slate-800 dark:text-slate-400 dark:group-hover:bg-rose-500/20 dark:group-hover:text-rose-300'
                        }`}
                      >
                        <FileText className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div
                          className={`text-sm font-bold ${
                            isSelected
                              ? 'text-[#B91C36] dark:text-rose-200'
                              : 'text-slate-800 dark:text-slate-100'
                          }`}
                        >
                          Билет №{t.number}
                        </div>
                          <span className="truncate text-xs text-slate-500 dark:text-slate-400">
                            <MathText text={t.topicTag} />
                          </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {bestScore && (
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[11px] font-extrabold ${
                            bestScore >= 4
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                              : 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                          }`}
                        >
                          {bestScore}
                        </span>
                      )}
                      {isMastered && (
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E13B52] text-white">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Right Detail Panel: Active Ticket Workspace */}
        <section className="lg:col-span-8">
          <div className="card-surface rounded-3xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-[#171A23] sm:p-7">
            {/* Ticket Top Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5 dark:border-slate-800">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#E13B52]">
                  Экзаменационный билет · ОИБАС-26.03 · Н.С. Токмаков
                </div>
                <h2 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                  Билет №{activeTicket.number}
                  <span className="ml-2.5 text-base font-medium text-slate-400">
                    <MathText text={activeTicket.topicTag} />
                  </span>
                </h2>
              </div>

              {/* Switch between Exact Original & Mental-Math Generator! */}
              <div className="flex flex-wrap items-center gap-2">
                {useGeneratedVariant && (
                  <button
                    type="button"
                    onClick={() => setUseGeneratedVariant(false)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:border-[#E13B52]/40 hover:text-[#D12B44] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    Вернуть оригинал
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleGenerateFreshNumbers}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-[#FFF5F7] px-3.5 py-2 text-xs font-bold text-[#D12B44] transition-all hover:bg-[#E13B52] hover:text-white dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-[#E13B52] dark:hover:text-white"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Новые числа (в уме)</span>
                </button>
              </div>
            </div>

            {/* QUESTION 1: Oral Theory */}
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  1. <MathText text={activeTicket.question1.exactText} />
                </h3>
                <button
                  type="button"
                  onClick={() => setShowOralScript((s) => !s)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#E13B52]/40 hover:bg-[#FFF5F7] hover:text-[#D12B44] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {showOralScript ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>Скрыть шпаргалку</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      <span>Что сказать преподу на 5</span>
                    </>
                  )}
                </button>
              </div>

              {showOralScript && (
                <div className="mt-3.5 rounded-2xl border border-rose-200/70 bg-[#FFF8F9] p-4 dark:border-rose-500/25 dark:bg-rose-500/10">
                  <ul className="space-y-2 text-sm text-slate-800 dark:text-slate-100">
                    {activeTicket.question1.oralScript.map((line, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E13B52]" />
                        <MathText text={line} />
                      </li>
                    ))}
                  </ul>
                  {activeTicket.question1.keyFormulas.length > 0 && (
                    <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {activeTicket.question1.keyFormulas.map((kf, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-rose-200/60 bg-white px-3.5 py-2.5 dark:border-slate-700 dark:bg-[#141720]"
                        >
                          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            <MathText text={kf.label} />
                          </div>
                          <MathFormula latex={kf.latex} display />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Oral Self-Check Checklist */}
              <div className="mt-3.5 space-y-2">
                {activeTicket.question1.selfCheckItems.map((item, idx) => {
                  const checked = checkedTheoryItems.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setCheckedTheoryItems((prev) =>
                          prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
                        )
                      }
                      className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-all sm:text-sm ${
                        checked
                          ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950 dark:border-emerald-500/35 dark:bg-emerald-500/10 dark:text-emerald-200'
                          : 'border-slate-200/80 bg-white text-slate-700 hover:border-[#E13B52]/40 hover:bg-[#FFF9FA] dark:border-slate-800 dark:bg-[#12151E] dark:text-slate-300 dark:hover:border-rose-500/40'
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          checked
                            ? 'border-emerald-500 bg-emerald-500 text-white'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <MathText text={item} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* QUESTION 2: Practical Task (Original or Generated Mental-Math Variant) */}
            <div className="mt-7 border-t border-slate-100 pt-6 dark:border-slate-800">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  2. Практическая задача
                </h3>
                {useGeneratedVariant ? (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    <Sparkles className="h-3 w-3" />
                    <span>Сгенерирован свежий вариант (без калькулятора)</span>
                  </span>
                ) : (
                  <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    Точное условие из билета
                  </span>
                )}
              </div>

              <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-5 text-[15px] leading-relaxed text-slate-900 dark:border-slate-800 dark:bg-[#12151E] dark:text-slate-100">
                <MathText text={activePrompt} />
              </div>

              <form onSubmit={handleCheckAnswers} className="mt-4 space-y-3.5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {activeFields.map((field, idx) => {
                    const st = fieldStatuses[idx] ?? 'idle';
                    return (
                      <label key={idx} className="block">
                        <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                          <MathText text={field.label} />
                        </span>
                        <div className="relative">
                          <input
                            type="text"
                            value={fieldValues[idx] ?? ''}
                            onChange={(e) => {
                              const next = [...fieldValues];
                              next[idx] = e.target.value;
                              setFieldValues(next);
                              if (fieldStatuses[idx] !== 'idle') {
                                const ns = [...fieldStatuses];
                                ns[idx] = 'idle';
                                setFieldStatuses(ns);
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

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#E13B52] py-3.5 text-sm font-bold text-white shadow-sm shadow-[#E13B52]/25 transition-all hover:bg-[#C92C42] active:scale-[0.99]"
                >
                  Проверить задачу
                </button>
              </form>

              {/* Hints & Solution */}
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                {hintsShown < activeHints.length && (
                  <button
                    type="button"
                    onClick={() => setHintsShown((n) => n + 1)}
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#E13B52]/40 hover:bg-[#FFF5F7] hover:text-[#D12B44] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    Подсказка ({hintsShown}/{activeHints.length})
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowSolution((s) => !s)}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#E13B52]/40 hover:bg-[#FFF5F7] hover:text-[#D12B44] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {showSolution ? 'Скрыть решение' : 'Показать пошаговое решение'}
                </button>
              </div>

              {hintsShown > 0 && (
                <div className="mt-3.5 space-y-2">
                  {activeHints.slice(0, hintsShown).map((h, i) => (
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

              {showSolution && (
                <div className="mt-4 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#12151E]">
                  <div className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#E13B52]">
                    Пошаговый разбор
                  </div>
                  <ol className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                    {activeSteps.map((st, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FDECEE] text-[11px] font-bold text-[#D12B44] dark:bg-rose-500/20 dark:text-rose-300">
                          {i + 1}
                        </span>
                        <MathText text={st} />
                      </li>
                    ))}
                  </ol>
                  <div className="mt-3 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm font-semibold text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200">
                    Ответ: <MathText text={activeFinal} />
                  </div>
                </div>
              )}
            </div>

            {/* Grade Save & Next Ticket Footer */}
            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Оцени свой ответ:
                </span>
                {[5, 4, 3, 2].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleSaveGrade(g)}
                    className={`h-9 w-9 rounded-xl text-sm font-bold transition-all ${
                      savedBanner === g ||
                      (savedBanner === null &&
                        (checkedTheoryItems.length > 0 ||
                          fieldStatuses.some((s) => s !== 'idle')) &&
                        suggestedGrade === g)
                        ? 'bg-[#E13B52] text-white shadow-sm'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-[#E13B52]/50 hover:bg-[#FFF5F7] hover:text-[#D12B44] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {g}
                  </button>
                ))}
                {savedBanner && (
                  <span className="ml-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    Оценка {savedBanner} сохранена!
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleNextTicket}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 transition-all hover:border-[#E13B52] hover:bg-[#E13B52] hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-[#E13B52] dark:hover:bg-[#E13B52]"
              >
                <span>Следующий билет</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
