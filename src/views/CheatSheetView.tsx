import React, { useState, useMemo } from 'react';
import { Search, Printer, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import type { CheatSheetSection, CourseModule } from '../types/course';
import { MathFormula, MathText } from '../components/MathText';

interface CheatSheetViewProps {
  sections: CheatSheetSection[];
  modules: CourseModule[];
  completedLessons: string[];
  masteredTickets: number[];
  onOpenModuleTheory: (moduleId: string) => void;
  onOpenTicket: (ticketNum: number) => void;
}

const NIGHT_STAGES = [
  {
    step: 1,
    title: 'База и быстрые 8 билетов',
    duration: '60–80 мин',
    desc: 'Матрицы, СЛАУ (Крамер/Гаусс) и Множества — самые понятные и лёгкие баллы.',
    moduleIds: ['mod1', 'mod2', 'mod5'],
    tickets: [1, 2, 3, 4, 5, 6, 12, 13],
  },
  {
    step: 2,
    title: 'Пространства, базис и геометрия',
    duration: '60 мин',
    desc: 'Разбираемся с векторами и базисом с нуля + прямые и кривые 2-го порядка.',
    moduleIds: ['mod3', 'mod4'],
    tickets: [7, 8, 9, 10, 11],
  },
  {
    step: 3,
    title: 'Пределы и производные',
    duration: '75 мин',
    desc: 'Закрываем сразу 9 билетов по матанализу: 0/0, разрывы, таблица производных и экстремумы.',
    moduleIds: ['mod6', 'mod7'],
    tickets: [14, 15, 16, 17, 18, 19, 20, 21, 22],
  },
  {
    step: 4,
    title: 'Интегралы + прогон билетов',
    duration: '45 мин',
    desc: 'Первообразная, замена переменной, Ньютон–Лейбниц и финальный прогон случайных билетов.',
    moduleIds: ['mod8'],
    tickets: [23, 24, 25],
  },
];

export const CheatSheetView: React.FC<CheatSheetViewProps> = ({
  sections,
  modules,
  completedLessons,
  masteredTickets,
  onOpenModuleTheory,
  onOpenTicket,
}) => {
  const [query, setQuery] = useState('');
  const [activeMod, setActiveMod] = useState<string>('all');

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sections
      .filter((s) => activeMod === 'all' || s.moduleId === activeMod)
      .map((s) => ({
        ...s,
        items: q
          ? s.items.filter(
              (item) =>
                item.name.toLowerCase().includes(q) ||
                item.whenToUse.toLowerCase().includes(q) ||
                item.latex.toLowerCase().includes(q)
            )
          : s.items,
      }))
      .filter((s) => s.items.length > 0);
  }, [sections, query, activeMod]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            План и шпаргалка
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Пошаговый маршрут на ночь и все главные формулы экзамена на одной странице
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-2 self-start rounded-xl bg-[#E13B52] px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-[#E13B52]/25 transition-all hover:bg-[#C92C42] sm:self-auto"
        >
          <Printer className="h-4 w-4" />
          <span>Печать / Сохранить PDF</span>
        </button>
      </div>

      {/* 4-Stage Overnight Plan */}
      <section className="no-print">
        <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <Sparkles className="h-4 w-4 text-[#E13B52]" />
          <span>Оптимальный маршрут подготовки</span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {NIGHT_STAGES.map((stage) => {
            const stageModules = modules.filter((m) => stage.moduleIds.includes(m.id));
            const totalL = stageModules.reduce((acc, m) => acc + m.lessons.length, 0);
            const doneL = stageModules.reduce(
              (acc, m) => acc + m.lessons.filter((l) => completedLessons.includes(l.id)).length,
              0
            );
            const doneTickets = stage.tickets.filter((tn) => masteredTickets.includes(tn)).length;
            const stageDone = doneL === totalL && doneTickets === stage.tickets.length;

            return (
              <div
                key={stage.step}
                className="card-surface flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 transition-all hover:border-[#E13B52]/40 dark:border-slate-800 dark:bg-[#171A23] dark:hover:border-rose-500/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FDECEE] px-2.5 py-1 text-xs font-bold text-[#D12B44] dark:bg-rose-500/15 dark:text-rose-300">
                      Этап {stage.step} · {stage.duration}
                    </span>
                    {stageDone ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    ) : (
                      <span className="text-xs font-semibold text-slate-400">
                        Уроки {doneL}/{totalL} · Билеты {doneTickets}/{stage.tickets.length}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                    {stage.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {stage.desc}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  {stageModules.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onOpenModuleTheory(m.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-[#E13B52] hover:text-white dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-[#E13B52]"
                    >
                      <span>{m.shortTitle}</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => onOpenTicket(stage.tickets[0])}
                    className="ml-auto text-xs font-bold text-[#E13B52] hover:underline"
                  >
                    К билетам →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Formula Cheat Sheet */}
      <section className="space-y-4">
        <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveMod('all')}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeMod === 'all'
                  ? 'bg-[#E13B52] text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-[#E13B52]/40 hover:text-[#D12B44] dark:border-slate-800 dark:bg-[#171A23] dark:text-slate-300'
              }`}
            >
              Все формулы
            </button>
            {modules.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveMod(m.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeMod === m.id
                    ? 'bg-[#E13B52] text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-[#E13B52]/40 hover:text-[#D12B44] dark:border-slate-800 dark:bg-[#171A23] dark:text-slate-300'
                }`}
              >
                {m.number}. {m.shortTitle}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск формулы..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-[#E13B52] dark:border-slate-800 dark:bg-[#171A23] dark:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredSections.map((sec) => (
            <div
              key={sec.id}
              className="card-surface rounded-3xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-[#171A23]"
            >
              <div className="mb-3.5 flex items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {sec.title}
                </h3>
                <span className="rounded-lg bg-[#FDECEE] px-2.5 py-0.5 text-[11px] font-bold text-[#D12B44] dark:bg-rose-500/15 dark:text-rose-300">
                  {sec.badge}
                </span>
              </div>

              <div className="space-y-3">
                {sec.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 transition-colors hover:border-[#E13B52]/30 dark:border-slate-800 dark:bg-[#12151E]"
                  >
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      <MathText text={item.name} />
                    </div>
                    <div className="my-1.5 text-slate-900 dark:text-white">
                      <MathFormula latex={item.latex} display />
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      <MathText text={item.whenToUse} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
