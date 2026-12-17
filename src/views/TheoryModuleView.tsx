import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  AlertTriangle,
  Sparkles,
  BookOpen,
  Layers,
  FlaskConical,
  Clock,
} from 'lucide-react';
import type { CourseModule } from '../types/course';
import { MathText, MathFormula } from '../components/MathText';
import { MathLabHost } from '../components/labs/MathLabHost';

interface TheoryModuleViewProps {
  modules: CourseModule[];
  selectedModuleId: string;
  onSelectModule: (moduleId: string) => void;
  completedLessons: string[];
  onToggleLesson: (lessonId: string) => void;
  onMarkLessonComplete: (lessonId: string) => void;
  onGoToPractice: (moduleId: string) => void;
  onOpenTicket: (ticketNum: number) => void;
}

export const TheoryModuleView: React.FC<TheoryModuleViewProps> = ({
  modules,
  selectedModuleId,
  onSelectModule,
  completedLessons,
  onToggleLesson,
  onMarkLessonComplete,
  onGoToPractice,
  onOpenTicket,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeLessonIndex, setActiveLessonIndex] = useState(0);
  const [showLab, setShowLab] = useState(true);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [showExample, setShowExample] = useState(true);

  const activeModule = useMemo(
    () => modules.find((m) => m.id === selectedModuleId) ?? modules[0],
    [modules, selectedModuleId]
  );

  // Reset lesson index when switching modules
  useEffect(() => {
    setActiveLessonIndex(0);
    setSelectedChoice(null);
    setShowExample(true);
  }, [selectedModuleId]);

  useEffect(() => {
    setSelectedChoice(null);
  }, [activeLessonIndex]);

  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return modules;
    return modules.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.shortTitle.toLowerCase().includes(q) ||
        m.lessons.some(
          (l) => l.title.toLowerCase().includes(q) || l.eli5.toLowerCase().includes(q)
        )
    );
  }, [modules, searchQuery]);

  const lesson = activeModule.lessons[activeLessonIndex] ?? activeModule.lessons[0];
  const isLessonDone = completedLessons.includes(lesson.id);

  const handleMicroCheckSelect = (idx: number) => {
    setSelectedChoice(idx);
    if (idx === lesson.microCheck.correctIndex) {
      onMarkLessonComplete(lesson.id);
    }
  };

  const handleNextLesson = () => {
    onMarkLessonComplete(lesson.id);
    if (activeLessonIndex < activeModule.lessons.length - 1) {
      setActiveLessonIndex((i) => i + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const modIdx = modules.findIndex((m) => m.id === activeModule.id);
      if (modIdx >= 0 && modIdx < modules.length - 1) {
        onSelectModule(modules[modIdx + 1].id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Search (matching mockup Screen 2) */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Теория
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Объяснение каждой темы с нуля — на пальцах и строго для ответа преподавателю
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Поиск по темам..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 shadow-2xs outline-none transition-all placeholder:text-slate-400 focus:border-[#E13B52] focus:ring-2 focus:ring-[#E13B52]/15 dark:border-slate-800 dark:bg-[#171A23] dark:text-white dark:placeholder:text-slate-500"
          />
        </div>
      </div>

      {/* Master-Detail Split Layout (matching mockup Screen 2) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Sidebar: 8 Modules Accordion */}
        <aside className="space-y-2.5 lg:col-span-4">
          {filteredModules.map((mod) => {
            const isSelected = mod.id === activeModule.id;
            const doneInMod = mod.lessons.filter((l) => completedLessons.includes(l.id)).length;

            return (
              <div
                key={mod.id}
                className={`overflow-hidden rounded-2xl border transition-all duration-150 ${
                  isSelected
                    ? 'border-[#E13B52]/35 bg-[#FFF6F7] shadow-xs dark:border-rose-500/35 dark:bg-[#1C1822]'
                    : 'border-slate-200/80 bg-white hover:border-[#E13B52]/30 hover:bg-[#FFF9FA] dark:border-slate-800 dark:bg-[#171A23] dark:hover:border-rose-500/30 dark:hover:bg-[#1D202C]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectModule(mod.id)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold transition-colors ${
                        isSelected
                          ? 'bg-[#E13B52] text-white'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {mod.number}
                    </div>
                    <div className="min-w-0">
                      <div
                        className={`truncate text-sm font-bold ${
                          isSelected
                            ? 'text-[#B91C36] dark:text-rose-300'
                            : 'text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {mod.shortTitle}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {mod.lessons.length} уроков · пройдено {doneInMod}/{mod.lessons.length}
                      </div>
                    </div>
                  </div>
                  {isSelected ? (
                    <ChevronDown className="h-4 w-4 shrink-0 text-[#E13B52]" />
                  ) : (
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                  )}
                </button>

                {/* Lesson sub-list inside active module */}
                {isSelected && (
                  <div className="border-t border-rose-200/60 bg-white/80 px-2.5 py-2 dark:border-rose-500/15 dark:bg-[#14161F]/70">
                    {mod.lessons.map((l, idx) => {
                      const active = idx === activeLessonIndex;
                      const done = completedLessons.includes(l.id);
                      return (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => setActiveLessonIndex(idx)}
                          className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors ${
                            active
                              ? 'bg-[#FDECEE] font-semibold text-[#C8233C] dark:bg-rose-500/20 dark:text-rose-200'
                              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
                          }`}
                        >
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                              done
                                ? 'bg-emerald-500 text-white'
                                : active
                                  ? 'bg-[#E13B52] text-white'
                                  : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {done ? <Check className="h-3 w-3" /> : idx + 1}
                          </span>
                          <span className="line-clamp-2 leading-snug">
                            <MathText text={l.title} />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </aside>

        {/* Right Detail Panel */}
        <article className="space-y-5 lg:col-span-8">
          {/* Lesson Top Summary Card */}
          <div className="card-surface rounded-3xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-[#171A23] sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-[#FDECEE] px-2.5 py-1 text-xs font-bold text-[#D12B44] dark:bg-rose-500/15 dark:text-rose-300">
                  Модуль {activeModule.number} · Урок {activeLessonIndex + 1} из{' '}
                  {activeModule.lessons.length}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <Clock className="h-3.5 w-3.5" />~{lesson.durationMin} мин
                </span>
                {activeModule.ticketNumbers.map((tn) => (
                  <button
                    key={tn}
                    type="button"
                    onClick={() => onOpenTicket(tn)}
                    className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-600 transition-colors hover:border-[#E13B52]/50 hover:bg-[#FFF5F7] hover:text-[#D12B44] dark:border-slate-700 dark:text-slate-300 dark:hover:border-rose-500/50 dark:hover:text-rose-300"
                  >
                    Билет №{tn}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onToggleLesson(lesson.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isLessonDone
                    ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-[#E13B52]/40 hover:text-[#D12B44] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{isLessonDone ? 'Пройдено' : 'Отметить пройденным'}</span>
              </button>
            </div>

            <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              <MathText text={lesson.title} />
            </h2>

            {/* "На пальцах с нуля" Callout */}
            <div className="mt-5 rounded-2xl border border-rose-200/70 bg-[#FFF6F7] p-5 dark:border-rose-500/25 dark:bg-rose-500/10">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D12B44] dark:text-rose-300">
                <Sparkles className="h-4 w-4" />
                <span>На пальцах с нуля</span>
              </div>
              <div className="text-sm leading-relaxed text-slate-800 dark:text-slate-100 sm:text-[15px]">
                <MathText text={lesson.eli5} />
              </div>
            </div>

            {/* Formal Definition for Professor */}
            <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#12151E]">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <BookOpen className="h-4 w-4 text-[#E13B52]" />
                <span>Строго для ответа на 5</span>
              </div>
              <div className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 sm:text-[15px]">
                <MathText text={lesson.formal} />
              </div>
            </div>

            {/* Key Formulas Grid */}
            {lesson.formulas.length > 0 && (
              <div className="mt-6">
                <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <Layers className="h-4 w-4 text-[#E13B52]" />
                  <span>Ключевые формулы</span>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {lesson.formulas.map((f, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-slate-200/80 bg-white p-4 transition-colors hover:border-[#E13B52]/35 dark:border-slate-800 dark:bg-[#131620]"
                    >
                      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        <MathText text={f.label} />
                      </div>
                      <div className="mt-1.5 text-slate-900 dark:text-white">
                        <MathFormula latex={f.latex} display />
                      </div>
                      {f.note && (
                        <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                          <MathText text={f.note} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Embedded Interactive SVG Lab */}
            {lesson.labId && (
              <div className="mt-6 rounded-2xl border border-slate-200/90 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-[#12151E]">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FDECEE] text-[#E13B52] dark:bg-rose-500/15 dark:text-rose-300">
                      <FlaskConical className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        Интерактивная лаборатория
                      </div>
                      {lesson.labHint && (
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          <MathText text={lesson.labHint} />
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowLab((s) => !s)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 transition-colors hover:border-[#E13B52]/40 hover:text-[#D12B44] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    {showLab ? 'Свернуть' : 'Открыть лабу'}
                  </button>
                </div>
                {showLab && <MathLabHost labId={lesson.labId} />}
              </div>
            )}

            {/* Exam Traps (Ключевые ловушки) */}
            {lesson.examTraps.length > 0 && (
              <div className="mt-6 rounded-2xl border border-amber-200/90 bg-amber-50/70 p-5 dark:border-amber-500/25 dark:bg-amber-500/10">
                <div className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Где чаще всего ошибаются на зачёте</span>
                </div>
                <ul className="space-y-2 text-sm text-amber-950 dark:text-amber-100">
                  {lesson.examTraps.map((trap, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-[#E13B52]" />
                      <MathText text={trap} />
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Worked Step-by-step Example */}
            <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-[#131620]">
              <button
                type="button"
                onClick={() => setShowExample((s) => !s)}
                className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
              >
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#E13B52]">
                    Разбор примера шаг за шагом
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                    <MathText text={lesson.example.title} />
                  </div>
                </div>
                <ChevronDown
                  className={`h-5 w-5 text-slate-400 transition-transform ${showExample ? 'rotate-180' : ''}`}
                />
              </button>

              {showExample && (
                <div className="border-t border-slate-100 px-5 py-4 dark:border-slate-800">
                  <div className="rounded-xl bg-slate-50 p-3.5 text-sm font-medium text-slate-900 dark:bg-slate-900/70 dark:text-slate-100">
                    <MathText text={lesson.example.problem} />
                  </div>
                  <ol className="mt-4 space-y-2.5">
                    {lesson.example.steps.map((st, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-200">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FDECEE] text-xs font-bold text-[#D12B44] dark:bg-rose-500/20 dark:text-rose-300">
                          {idx + 1}
                        </span>
                        <div className="pt-0.5 leading-relaxed">
                          <MathText text={st} />
                        </div>
                      </li>
                    ))}
                  </ol>
                  <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm font-semibold text-emerald-900 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-200">
                    Ответ: <MathText text={lesson.example.answer} />
                  </div>
                </div>
              )}
            </div>

            {/* Micro-check MCQ */}
            <div className="mt-6 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#12151E]">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Быстрая проверка понимания
              </div>
              <div className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white sm:text-base">
                <MathText text={lesson.microCheck.question} />
              </div>
              <div className="mt-3.5 space-y-2">
                {lesson.microCheck.options.map((opt, idx) => {
                  const isPicked = selectedChoice === idx;
                  const isCorrect = idx === lesson.microCheck.correctIndex;
                  const showResult = selectedChoice !== null;

                  let style =
                    'border-slate-200 bg-white text-slate-800 hover:border-[#E13B52]/50 hover:bg-[#FFF5F7] dark:border-slate-700 dark:bg-[#171A23] dark:text-slate-200 dark:hover:border-rose-500/50 dark:hover:bg-rose-500/10';
                  if (showResult && isCorrect) {
                    style =
                      'border-emerald-500 bg-emerald-50 text-emerald-950 dark:bg-emerald-500/15 dark:text-emerald-200';
                  } else if (showResult && isPicked && !isCorrect) {
                    style =
                      'border-rose-500 bg-rose-50 text-rose-950 dark:bg-rose-500/15 dark:text-rose-200';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleMicroCheckSelect(idx)}
                      className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all ${style}`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold ${
                          showResult && isCorrect
                            ? 'border-emerald-500 bg-emerald-500 text-white'
                            : isPicked
                              ? 'border-[#E13B52] bg-[#E13B52] text-white'
                              : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {showResult && isCorrect ? <Check className="h-3 w-3" /> : idx + 1}
                      </span>
                      <MathText text={opt} />
                    </button>
                  );
                })}
              </div>

              {selectedChoice !== null && (
                <div
                  className={`mt-3.5 rounded-xl p-3.5 text-sm ${
                    selectedChoice === lesson.microCheck.correctIndex
                      ? 'bg-emerald-100/70 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200'
                      : 'bg-rose-100/70 text-rose-900 dark:bg-rose-500/15 dark:text-rose-200'
                  }`}
                >
                  <MathText text={lesson.microCheck.explanation} />
                </div>
              )}
            </div>

            {/* Bottom Numbered Pagination + Action CTA (matching mockup Screen 2!) */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5 dark:border-slate-800">
              <div className="flex items-center gap-1.5">
                {activeModule.lessons.map((l, idx) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => {
                      setActiveLessonIndex(idx);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold transition-all ${
                      idx === activeLessonIndex
                        ? 'bg-[#E13B52] text-white shadow-sm shadow-[#E13B52]/30'
                        : 'border border-slate-200 bg-white text-slate-600 hover:border-[#E13B52]/40 hover:bg-[#FFF5F7] hover:text-[#D12B44] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onGoToPractice(activeModule.id)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:border-[#E13B52]/40 hover:bg-[#FFF5F7] hover:text-[#D12B44] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  К практике по теме
                </button>
                <button
                  type="button"
                  onClick={handleNextLesson}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#E13B52] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#E13B52]/25 transition-all hover:bg-[#C92C42]"
                >
                  <span>
                    {activeLessonIndex < activeModule.lessons.length - 1
                      ? 'Следующий урок'
                      : 'Следующий модуль'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};
