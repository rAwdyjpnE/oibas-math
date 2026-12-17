import React, { useState } from 'react';
import { Printer, Scissors, RotateCw, Eye, BookOpenCheck, Sparkles } from 'lucide-react';
import { origamiBooks, type OrigamiBook, type OrigamiPage } from '../data/origamiSheets';
import { MathText, MathFormula } from '../components/MathText';

const TOP_ROW_ORDER = [5, 4, 3, 2]; // Rotated 180deg for origami fold
const BOTTOM_ROW_ORDER = [6, 7, 8, 1]; // Upright (1 = cover)

const OrigamiPanel: React.FC<{
  page: OrigamiPage;
  rotate180: boolean;
}> = ({ page, rotate180 }) => {
  return (
    <div
      className={`origami-panel relative flex h-full w-full flex-col justify-between bg-white p-2.5 text-slate-900 ${
        rotate180 ? 'origami-rotated' : ''
      }`}
    >
      {page.isCover ? (
        <div className="flex h-full flex-col items-center justify-center text-center px-2">
          <div className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-slate-600">
            ЭКЗАМЕНАЦИОННЫЕ ШПАРГАЛКИ
          </div>
          <div className="mt-2 text-lg font-black tracking-tight text-slate-950">
            {page.coverTitle}
          </div>
          <div className="mt-0.5 text-base font-extrabold text-[#D12B44]">
            {page.coverSubtitle}
          </div>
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
            надрезать по сплошной чёрной линии в центре; сложить по длинной и свести края к центру.
            Печать A4 (альбомная), масштаб 100%.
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

      {/* Mini Page Footer matching physics zine */}
      <div className="mt-1 flex items-center justify-between border-t border-slate-300 pt-0.5 text-[7.5px] font-semibold text-slate-500">
        <span>{page.footerLeft}</span>
        <span>Стр. {page.pageNum}</span>
      </div>
    </div>
  );
};

const OrigamiSheetA4: React.FC<{
  book: OrigamiBook;
  screenReadableMode: boolean;
}> = ({ book, screenReadableMode }) => {
  const byNum = (n: number) => book.pages.find((p) => p.pageNum === n)!;

  if (screenReadableMode) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{book.title}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">{book.subtitle}</p>
          </div>
          <span className="rounded-lg bg-[#FDECEE] px-2.5 py-1 text-xs font-bold text-[#D12B44] dark:bg-rose-500/15 dark:text-rose-300">
            Просмотр страниц 1–8 по порядку
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
            <div
              key={num}
              className="aspect-[74/105] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700"
            >
              <OrigamiPanel page={byNum(num)} rotate180={false} />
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
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{book.title}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {book.subtitle} · Верхний ряд перевёрнут на 180° для складывания книжкой
          </p>
        </div>
        <span className="rounded-lg bg-[#FDECEE] px-2.5 py-1 text-xs font-bold text-[#D12B44] dark:bg-rose-500/15 dark:text-rose-300">
          {book.badge}
        </span>
      </div>

      {/* Exact A4 Landscape 4x2 Sheet */}
      <div className="overflow-x-auto pb-2 print:overflow-visible print:pb-0">
        <div className="origami-a4-sheet relative mx-auto grid aspect-[297/210] min-w-[960px] grid-cols-4 grid-rows-2 border border-dashed border-slate-400 bg-white shadow-md print:min-w-0 print:shadow-none">
          {/* Top Row (rotated 180deg): Pages 5, 4, 3, 2 */}
          {TOP_ROW_ORDER.map((num, idx) => (
            <div
              key={`top-${num}`}
              className={`overflow-hidden border-b border-dashed border-slate-400 ${
                idx < 3 ? 'border-r border-dashed border-slate-400' : ''
              }`}
            >
              <OrigamiPanel page={byNum(num)} rotate180 />
            </div>
          ))}

          {/* Bottom Row (upright): Pages 6, 7, 8, 1 */}
          {BOTTOM_ROW_ORDER.map((num, idx) => (
            <div
              key={`bot-${num}`}
              className={`overflow-hidden ${
                idx < 3 ? 'border-r border-dashed border-slate-400' : ''
              }`}
            >
              <OrigamiPanel page={byNum(num)} rotate180={false} />
            </div>
          ))}

          {/* Solid BLACK cut line across the middle two panels (25% to 75% horizontally, at 50% height) */}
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
};

export const OrigamiCheatsView: React.FC = () => {
  const [selectedBook, setSelectedBook] = useState<'all' | 'book1' | 'book2'>('all');
  const [screenReadableMode, setScreenReadableMode] = useState(false);

  const visibleBooks =
    selectedBook === 'all'
      ? origamiBooks
      : origamiBooks.filter((b) => b.id === selectedBook);

  const handlePrint = () => {
    const prev = screenReadableMode;
    if (prev) {
      setScreenReadableMode(false);
      window.setTimeout(() => {
        window.print();
      }, 150);
    } else {
      window.print();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header (hidden on print) */}
      <div className="no-print flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#FDECEE] px-3 py-1 text-xs font-bold text-[#D12B44] dark:bg-rose-500/15 dark:text-rose-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Формат карманных книжек-оригами · 2 листа A4</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Шпоры на экзамен
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Все 25 билетов + векторные пространства и базис упакованы в 2 мини-книжки формата A4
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
                <span>Показать макет A4 (для печати)</span>
              </>
            ) : (
              <>
                <Eye className="h-4 w-4 text-[#E13B52]" />
                <span>Удобно читать с экрана</span>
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

      {/* Folding Guide Card (hidden on print) */}
      <section className="no-print card-surface rounded-3xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-[#171A23]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <BookOpenCheck className="h-4.5 w-4.5 text-[#E13B52]" />
            <span>Как собрать карманную книжку из 1 листа A4 за 30 секунд</span>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200/90 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800/80">
            {[
              { id: 'all' as const, label: 'Обе книжки (2 листа)' },
              { id: 'book1' as const, label: 'Книжка №1 (1–13)' },
              { id: 'book2' as const, label: 'Книжка №2 (14–25)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedBook(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  selectedBook === tab.id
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
            {
              step: '1',
              title: 'Распечатай на A4',
              text: 'Альбомная ориентация, масштаб 100%, поля «Минимальные» (или «Нет»).',
            },
            {
              step: '2',
              title: 'Согни 3 раза',
              text: 'Пополам по длинной (разверни), затем дважды по короткой — получится 8 секций.',
            },
            {
              step: '3',
              title: 'Сделай 1 надрез',
              text: 'Согни по короткой и разрежь ТОЛЬКО по сплошной чёрной линии посередине.',
            },
            {
              step: '4',
              title: 'Сложи книжкой',
              text: 'Согни по длинной, сведи края к центру и расправь 8 страниц в ладонный формат!',
            },
          ].map((s) => (
            <div
              key={s.step}
              className="rounded-2xl border border-slate-100 bg-slate-50/75 p-3.5 dark:border-slate-800 dark:bg-[#12151E]"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#E13B52] text-xs font-extrabold text-white">
                  {s.step}
                </span>
                <span className="text-xs font-bold text-slate-900 dark:text-white">{s.title}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {s.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Origami Sheets */}
      <div className="space-y-8 print:space-y-0">
        {visibleBooks.map((book) => (
          <OrigamiSheetA4
            key={book.id}
            book={book}
            screenReadableMode={screenReadableMode}
          />
        ))}
      </div>
    </div>
  );
};
