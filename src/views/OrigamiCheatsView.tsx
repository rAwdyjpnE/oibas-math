import React, { useState } from 'react';
import {
  Printer,
  Scissors,
  RotateCw,
  Eye,
  BookOpenCheck,
  Sparkles,
  FileCheck2,
  BookMarked,
} from 'lucide-react';
import { origamiBooks, type OrigamiBook, type OrigamiPage } from '../data/origamiSheets';
import {
  origamiTicketBooks,
  type TicketOrigamiBook,
  type TicketOrigamiPage,
} from '../data/origamiTicketsBooks';
import { MathText, MathFormula } from '../components/MathText';

const TOP_ROW_ORDER = [5, 4, 3, 2]; // Rotated 180deg for origami fold
const BOTTOM_ROW_ORDER = [6, 7, 8, 1]; // Upright (1 = cover)

type CheatMode = 'tickets25' | 'formulas';

/* ---------- Mode 1 Panel: Formula / Topic Cheat-Book ---------- */
const FormulaPanel: React.FC<{ page: OrigamiPage; rotate180: boolean }> = ({
  page,
  rotate180,
}) => (
  <div
    className={`origami-panel relative flex h-full w-full flex-col justify-between bg-white p-2.5 text-slate-900 ${
      rotate180 ? 'origami-rotated' : ''
    }`}
  >
    {page.isCover ? (
      <div className="flex h-full flex-col items-center justify-center px-2 text-center">
        <div className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-slate-600">
          ЭКЗАМЕНАЦИОННЫЕ ШПАРГАЛКИ
        </div>
        <div className="mt-2 text-lg font-black tracking-tight text-slate-950">
          {page.coverTitle}
        </div>
        <div className="mt-0.5 text-base font-extrabold text-[#D12B44]">{page.coverSubtitle}</div>
        <div className="mt-1 rounded-md border border-slate-300 bg-slate-50 px-2.5 py-0.5 text-[10px] font-bold text-slate-800">
          {page.coverRange}
        </div>
        <div className="my-2.5 h-px w-full bg-slate-900" />
        <ul className="w-full space-y-1 text-left text-[8.5px] leading-snug text-slate-800">
          {page.coverBullets?.map((b, idx) => (
            <li key={idx} className="flex items-start gap-1">
              <span className="font-bold">•</span>
              <span>{b}</span>
            </li>
          ))}
        </ul>
        <div className="my-2.5 h-px w-full bg-slate-300" />
        <p className="text-left text-[7.5px] leading-snug text-slate-600">
          <strong>Сборка:</strong> сложить пополам по длинной, развернуть; дважды по короткой;
          надрезать по сплошной чёрной линии; сложить по длинной и свести края к центру. Печать A4
          (альбомная), 100%.
        </p>
      </div>
    ) : (
      <div className="flex-1 overflow-hidden">
        {page.sectionHeader && (
          <div className="mb-1.5 border-b border-slate-900 pb-0.5 text-[8.5px] font-black uppercase tracking-wide text-slate-950">
            {page.sectionHeader}
          </div>
        )}
        <div className="space-y-1.5">
          {page.items?.map((item, idx) => (
            <div key={idx} className="leading-[1.22]">
              <div className="text-[8.5px] font-extrabold text-slate-950">
                {item.num} <MathText text={item.title} />
              </div>
              <div className="mt-0.5 text-[7.6px] text-slate-800">
                <MathText text={item.summary} />
              </div>
              <div className="origami-formula my-1 rounded border border-slate-900/75 bg-slate-50/70 px-1.5 py-0.5 text-center text-[8px] text-slate-950">
                <MathFormula latex={item.formula} display={false} />
              </div>
              <div className="text-[7.2px] text-slate-600">
                <MathText text={item.note} />
              </div>
            </div>
          ))}
        </div>
      </div>
    )}

    <div className="mt-1 flex items-center justify-between border-t border-slate-300 pt-0.5 text-[7.5px] font-semibold text-slate-500">
      <span>{page.footerLeft}</span>
      <span>Стр. {page.pageNum}</span>
    </div>
  </div>
);

/* ---------- Mode 2 Panel: 1 Full Ticket per Pocket Page (Oral + Compact Solution + Answer) ---------- */
const TicketPanel: React.FC<{ page: TicketOrigamiPage; rotate180: boolean }> = ({
  page,
  rotate180,
}) => (
  <div
    className={`origami-panel relative flex h-full w-full flex-col justify-between bg-white p-2.5 text-slate-900 ${
      rotate180 ? 'origami-rotated' : ''
    }`}
  >
    {page.isCover ? (
      <div className="flex h-full flex-col items-center justify-center px-2 text-center">
        <div className="text-[8.5px] font-extrabold uppercase tracking-[0.14em] text-slate-600">
          ОИБАС-26.03 · МАТЕМАТИКА
        </div>
        <div className="mt-1.5 text-lg font-black tracking-tight text-slate-950">
          {page.coverTitle}
        </div>
        <div className="text-base font-extrabold text-[#D12B44]">{page.coverSubtitle}</div>
        <div className="mt-1 rounded-md border border-slate-300 bg-slate-50 px-2.5 py-0.5 text-[9.5px] font-bold text-slate-800">
          {page.coverRange}
        </div>
        <div className="my-2 h-px w-full bg-slate-900" />
        <ul className="w-full space-y-0.5 text-left text-[8px] leading-snug text-slate-800">
          {page.coverBullets?.map((b, idx) => (
            <li key={idx} className="flex items-start gap-1">
              <span className="font-bold text-[#D12B44]">•</span>
              <span>{b}</span>
            </li>
          ))}
        </ul>
        <div className="my-2 h-px w-full bg-slate-300" />
        <p className="text-left text-[7.2px] leading-snug text-slate-600">
          <strong>Сборка:</strong> пополам по длинной (развернуть), дважды по короткой, надрез по
          чёрной линии в центре, сложить книжкой. Печать A4 альбомная, 100%.
        </p>
      </div>
    ) : page.bonusTitle ? (
      <div className="flex-1 overflow-hidden">
        <div className="mb-1.5 border-b-2 border-slate-900 pb-0.5 text-[8.5px] font-black uppercase tracking-wide text-slate-950">
          {page.bonusTitle}
        </div>
        <div className="space-y-1.5">
          {page.bonusRows?.map((row, idx) => (
            <div key={idx} className="leading-[1.2]">
              <div className="text-[8px] font-extrabold text-slate-950">{row.head}</div>
              <div className="text-[7.3px] text-slate-800">
                <MathText text={row.body} />
              </div>
              {row.formula && (
                <div className="origami-formula mt-0.5 rounded border border-slate-900/75 bg-slate-50 px-1 py-0.5 text-center text-[7.6px]">
                  <MathFormula latex={row.formula} display={false} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    ) : (
      <div className="flex flex-1 flex-col justify-between overflow-hidden">
        <div>
          {/* Ticket Header Bar */}
          <div className="mb-1 flex items-center justify-between border-b-2 border-slate-950 pb-0.5">
            <span className="text-[8.5px] font-black uppercase tracking-wide text-slate-950">
              {page.headerBadge}
            </span>
          </div>

          {/* Question 1: Oral Answer */}
          <div className="mb-1.5">
            <div className="text-[8px] font-extrabold text-[#B91C36]">
              1. Устно: {page.q1Title}
            </div>
            <ul className="mt-0.5 space-y-0.5 text-[7.3px] leading-[1.2] text-slate-800">
              {page.q1Points?.map((pt, i) => (
                <li key={i}>
                  • <MathText text={pt} />
                </li>
              ))}
            </ul>
            {page.q1Formula && (
              <div className="origami-formula mt-1 rounded border border-slate-800/80 bg-slate-50 px-1 py-0.5 text-center text-[7.6px] text-slate-950">
                <MathFormula latex={page.q1Formula} display={false} />
              </div>
            )}
          </div>

          {/* Question 2: Compact Solution */}
          <div className="border-t border-dashed border-slate-400 pt-1">
            <div className="text-[7.8px] font-extrabold text-slate-950">
              2. Задача: <span className="font-semibold"><MathText text={page.q2Problem ?? ''} /></span>
            </div>
            <div className="mt-0.5 space-y-0.5 text-[7.2px] leading-[1.22] text-slate-800">
              {page.q2Steps?.map((st, i) => (
                <div key={i}>
                  <strong className="text-slate-600">{i + 1})</strong> <MathText text={st} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Highlighted Final Answer Box */}
        {page.q2Answer && (
          <div className="origami-formula mt-1 rounded border border-slate-950 bg-slate-100 px-1.5 py-0.5 text-[7.5px] font-bold leading-tight text-slate-950">
            Ответ: <MathText text={page.q2Answer} />
          </div>
        )}
      </div>
    )}

    <div className="mt-1 flex items-center justify-between border-t border-slate-300 pt-0.5 text-[7.2px] font-semibold text-slate-500">
      <span>{page.footerLeft}</span>
      <span>Стр. {page.pageNum}</span>
    </div>
  </div>
);

/* ---------- Reusable A4 Sheet Frame ---------- */
function SheetFrame<TPage extends { pageNum: number }>({
  title,
  subtitle,
  badge,
  pages,
  screenReadableMode,
  renderPanel,
}: {
  title: string;
  subtitle: string;
  badge: string;
  pages: TPage[];
  screenReadableMode: boolean;
  renderPanel: (page: TPage, rotate180: boolean) => React.ReactNode;
}) {
  const byNum = (n: number) => pages.find((p) => p.pageNum === n)!;

  if (screenReadableMode) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{title}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
          </div>
          <span className="rounded-lg bg-[#FDECEE] px-2.5 py-1 text-xs font-bold text-[#D12B44] dark:bg-rose-500/15 dark:text-rose-300">
            Страницы 1–8 прямо
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
            <div
              key={num}
              className="aspect-[74/105] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700"
            >
              {renderPanel(byNum(num), false)}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="origami-sheet-wrapper">
      <div className="no-print mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{title}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {subtitle} · Верхний ряд перевёрнут на 180° для складывания
          </p>
        </div>
        <span className="rounded-lg bg-[#FDECEE] px-2.5 py-1 text-xs font-bold text-[#D12B44] dark:bg-rose-500/15 dark:text-rose-300">
          {badge}
        </span>
      </div>

      <div className="overflow-x-auto pb-2 print:overflow-visible print:pb-0">
        <div className="origami-a4-sheet relative mx-auto grid aspect-[297/210] min-w-[960px] grid-cols-4 grid-rows-2 border border-dashed border-slate-400 bg-white shadow-md print:min-w-0 print:shadow-none">
          {TOP_ROW_ORDER.map((num, idx) => (
            <div
              key={`top-${num}`}
              className={`overflow-hidden border-b border-dashed border-slate-400 ${
                idx < 3 ? 'border-r border-dashed border-slate-400' : ''
              }`}
            >
              {renderPanel(byNum(num), true)}
            </div>
          ))}

          {BOTTOM_ROW_ORDER.map((num, idx) => (
            <div
              key={`bot-${num}`}
              className={`overflow-hidden ${
                idx < 3 ? 'border-r border-dashed border-slate-400' : ''
              }`}
            >
              {renderPanel(byNum(num), false)}
            </div>
          ))}

          {/* Solid black center cut line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/4 top-1/2 z-20 h-[3px] w-1/2 -translate-y-1/2 bg-black"
          />
          <div
            aria-hidden="true"
            className="no-print pointer-events-none absolute left-1/2 top-1/2 z-30 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-full bg-black px-2 py-0.5 text-[9px] font-bold text-white shadow"
          >
            <Scissors className="h-2.5 w-2.5" />
            <span>НАДРЕЗ</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export const OrigamiCheatsView: React.FC = () => {
  const [mode, setMode] = useState<CheatMode>('tickets25');
  const [selectedBookId, setSelectedBookId] = useState<string>('all');
  const [screenReadableMode, setScreenReadableMode] = useState(false);

  const switchMode = (next: CheatMode) => {
    setMode(next);
    setSelectedBookId('all');
  };

  const visibleFormulaBooks: OrigamiBook[] =
    selectedBookId === 'all'
      ? origamiBooks
      : origamiBooks.filter((b) => b.id === selectedBookId);

  const visibleTicketBooks: TicketOrigamiBook[] =
    selectedBookId === 'all'
      ? origamiTicketBooks
      : origamiTicketBooks.filter((b) => b.id === selectedBookId);

  const handlePrint = () => {
    if (screenReadableMode) {
      setScreenReadableMode(false);
      window.setTimeout(() => window.print(), 150);
    } else {
      window.print();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="no-print flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#FDECEE] px-3 py-1 text-xs font-bold text-[#D12B44] dark:bg-rose-500/15 dark:text-rose-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>2 формата карманных книжек-оригами · Печать на A4</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Шпоры на экзамен
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Выбирай режим: полная книжка по всем 25 билетам с решениями ИЛИ компактная шпора по формулам
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setScreenReadableMode((m) => !m)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:border-[#E13B52]/40 hover:bg-[#FFF5F7] hover:text-[#D12B44] dark:border-slate-800 dark:bg-[#171A23] dark:text-slate-200"
          >
            {screenReadableMode ? (
              <>
                <RotateCw className="h-4 w-4 text-[#E13B52]" />
                <span>Макет A4 (для печати)</span>
              </>
            ) : (
              <>
                <Eye className="h-4 w-4 text-[#E13B52]" />
                <span>Читать с экрана</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-xl bg-[#E13B52] px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-[#E13B52]/25 transition-all hover:bg-[#C92C42]"
          >
            <Printer className="h-4 w-4" />
            <span>Печать / Сохранить PDF (A4)</span>
          </button>
        </div>
      </div>

      {/* Mode Selector Cards (2 Modes) */}
      <div className="no-print grid grid-cols-1 gap-4 md:grid-cols-2">
        <button
          type="button"
          onClick={() => switchMode('tickets25')}
          className={`group flex items-start gap-4 rounded-2xl border p-5 text-left transition-all ${
            mode === 'tickets25'
              ? 'border-[#E13B52] bg-[#FFF5F7] shadow-sm dark:border-rose-500 dark:bg-rose-500/15'
              : 'border-slate-200/80 bg-white hover:border-[#E13B52]/40 hover:bg-[#FFF9FA] dark:border-slate-800 dark:bg-[#171A23] dark:hover:border-rose-500/40'
          }`}
        >
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
              mode === 'tickets25'
                ? 'bg-[#E13B52] text-white'
                : 'bg-slate-100 text-slate-600 group-hover:bg-[#FDECEE] group-hover:text-[#E13B52] dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            <FileCheck2 className="h-5 w-5" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                Все 25 билетов с решениями
              </span>
              <span className="rounded-md bg-[#E13B52] px-2 py-0.5 text-[10px] font-bold text-white">
                4 книжки A4
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              <strong>1 билет = 1 целая страница:</strong> устный ответ на 5 + условие задачи +
              компактное решение + точный ответ + лист сверки всех 25 ответов!
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => switchMode('formulas')}
          className={`group flex items-start gap-4 rounded-2xl border p-5 text-left transition-all ${
            mode === 'formulas'
              ? 'border-[#E13B52] bg-[#FFF5F7] shadow-sm dark:border-rose-500 dark:bg-rose-500/15'
              : 'border-slate-200/80 bg-white hover:border-[#E13B52]/40 hover:bg-[#FFF9FA] dark:border-slate-800 dark:bg-[#171A23] dark:hover:border-rose-500/40'
          }`}
        >
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
              mode === 'formulas'
                ? 'bg-[#E13B52] text-white'
                : 'bg-slate-100 text-slate-600 group-hover:bg-[#FDECEE] group-hover:text-[#E13B52] dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            <BookMarked className="h-5 w-5" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                Шпора по темам и формулам
              </span>
              <span className="rounded-md bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                2 книжки A4
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Классическая шпаргалка по разделам: определения, все формулы, правила знаков, базис и
              главные ловушки экзамена на 2 листах.
            </p>
          </div>
        </button>
      </div>

      {/* Booklet Filter + Compact Folding Instructions */}
      <section className="no-print card-surface rounded-3xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-[#171A23]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <BookOpenCheck className="h-4.5 w-4.5 text-[#E13B52]" />
            <span>Выбор книжки и сборка за 30 секунд</span>
          </div>

          <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200/90 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800/80">
            {mode === 'tickets25'
              ? [
                  { id: 'all', label: 'Все 4 книжки' },
                  { id: 'tbook1', label: 'Кн. 1 (Б1–7)' },
                  { id: 'tbook2', label: 'Кн. 2 (Б8–14)' },
                  { id: 'tbook3', label: 'Кн. 3 (Б15–21)' },
                  { id: 'tbook4', label: 'Кн. 4 (Б22–25+)' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedBookId(tab.id)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                      selectedBookId === tab.id
                        ? 'bg-[#E13B52] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))
              : [
                  { id: 'all', label: 'Обе книжки (2 листа)' },
                  { id: 'book1', label: 'Книжка №1 (1–13)' },
                  { id: 'book2', label: 'Книжка №2 (14–25)' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedBookId(tab.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                      selectedBookId === tab.id
                        ? 'bg-[#E13B52] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { step: '1', title: 'Распечатай A4', text: 'Альбомная ориентация, масштаб 100%, поля «Минимальные».' },
            { step: '2', title: 'Согни 3 раза', text: 'Пополам по длинной (разверни), затем дважды по короткой.' },
            { step: '3', title: '1 надрез в центре', text: 'Разрежь ТОЛЬКО по сплошной чёрной линии посередине.' },
            { step: '4', title: 'Сложи книжкой', text: 'Согни по длинной, сведи края к центру — 8 карманных страниц готовы!' },
          ].map((s) => (
            <div
              key={s.step}
              className="rounded-2xl border border-slate-100 bg-slate-50/75 p-3 dark:border-slate-800 dark:bg-[#12151E]"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#E13B52] text-[11px] font-extrabold text-white">
                  {s.step}
                </span>
                <span className="text-xs font-bold text-slate-900 dark:text-white">{s.title}</span>
              </div>
              <p className="mt-1 text-xs leading-snug text-slate-500 dark:text-slate-400">
                {s.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Active Origami Sheets */}
      <div className="space-y-8 print:space-y-0">
        {mode === 'tickets25'
          ? visibleTicketBooks.map((book) => (
              <SheetFrame
                key={book.id}
                title={book.title}
                subtitle={book.subtitle}
                badge={book.badge}
                pages={book.pages}
                screenReadableMode={screenReadableMode}
                renderPanel={(page, rot) => <TicketPanel page={page} rotate180={rot} />}
              />
            ))
          : visibleFormulaBooks.map((book) => (
              <SheetFrame
                key={book.id}
                title={book.title}
                subtitle={book.subtitle}
                badge={book.badge}
                pages={book.pages}
                screenReadableMode={screenReadableMode}
                renderPanel={(page, rot) => <FormulaPanel page={page} rotate180={rot} />}
              />
            ))}
      </div>
    </div>
  );
};
