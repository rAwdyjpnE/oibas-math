import React, { useMemo, useState } from 'react';
import { Layers, Sparkles } from 'lucide-react';
import { MathFormula, MathText } from '../MathText';

type SetOp = 'union' | 'intersection' | 'diffAB' | 'diffBA' | 'symDiff';

interface VennPreset {
  id: string;
  label: string;
  tag: string;
  setA: number[];
  setB: number[];
}

const PRESETS: VennPreset[] = [
  {
    id: 'ticket12',
    label: 'Билет №12: {1..5} и {2,4,6,8}',
    tag: 'Билет №12',
    setA: [1, 2, 3, 4, 5],
    setB: [2, 4, 6, 8],
  },
  {
    id: 'ticket13',
    label: 'Билет №13: {-2..2} и {0,1,2,3}',
    tag: 'Билет №13',
    setA: [-2, -1, 0, 1, 2],
    setB: [0, 1, 2, 3],
  },
  {
    id: 'homework',
    label: 'ДЗ: {-2,-1,0,1,2,3} и {0,2,3,4}',
    tag: 'ДЗ',
    setA: [-2, -1, 0, 1, 2, 3],
    setB: [0, 2, 3, 4],
  },
];

interface OpConfig {
  id: SetOp;
  latex: string;
  title: string;
  intuition: string;
  highlightOnlyA: boolean;
  highlightInter: boolean;
  highlightOnlyB: boolean;
}

const OPERATIONS: OpConfig[] = [
  {
    id: 'union',
    latex: 'A \\cup B',
    title: 'Объединение',
    intuition: 'Сваливаем всё из A и всё из B в одну кучу (дубликаты не повторяем).',
    highlightOnlyA: true,
    highlightInter: true,
    highlightOnlyB: true,
  },
  {
    id: 'intersection',
    latex: 'A \\cap B',
    title: 'Пересечение',
    intuition: 'Берём ТОЛЬКО общие элементы, которые есть и в A, и в B одновременно.',
    highlightOnlyA: false,
    highlightInter: true,
    highlightOnlyB: false,
  },
  {
    id: 'diffAB',
    latex: 'A \\setminus B',
    title: 'Разность A \\ B',
    intuition: 'Всё, что есть в A, но выкидываем то, что попало в B.',
    highlightOnlyA: true,
    highlightInter: false,
    highlightOnlyB: false,
  },
  {
    id: 'diffBA',
    latex: 'B \\setminus A',
    title: 'Разность B \\ A',
    intuition: 'Всё, что есть в B, но выкидываем то, что попало в A.',
    highlightOnlyA: false,
    highlightInter: false,
    highlightOnlyB: true,
  },
  {
    id: 'symDiff',
    latex: 'A \\triangle B',
    title: 'Симм. разность',
    intuition: 'Уникальные элементы (только в A или только в B), без общей середины!',
    highlightOnlyA: true,
    highlightInter: false,
    highlightOnlyB: true,
  },
];

const formatSetLatex = (items: number[]): string => {
  if (items.length === 0) return '\\emptyset';
  return `\\{${items.join(', ')}\\}`;
};

interface ZoneNodePos {
  x: number;
  y: number;
}

const layoutZoneItems = (
  items: number[],
  centerX: number,
  centerY: number,
  spreadX: number
): Array<{ val: number } & ZoneNodePos> => {
  const count = items.length;
  if (count === 0) return [];
  const cols = count >= 4 ? 2 : 1;
  const rows = Math.ceil(count / cols);
  const rowGap = 32;

  return items.map((val, idx) => {
    const row = Math.floor(idx / cols);
    const col = idx % cols;
    const itemsInRow = row === rows - 1 && count % cols !== 0 ? count % cols : cols;
    const x =
      itemsInRow === 1
        ? centerX
        : centerX + (col === 0 ? -spreadX / 2 : spreadX / 2);
    const y = centerY + (row - (rows - 1) / 2) * rowGap;
    return { val, x, y };
  });
};

export const VennDiagramLab: React.FC = () => {
  const [presetId, setPresetId] = useState<string>('ticket12');
  const [op, setOp] = useState<SetOp>('intersection');

  const preset = useMemo(
    () => PRESETS.find((p) => p.id === presetId) ?? PRESETS[0],
    [presetId]
  );

  const opConfig = useMemo(
    () => OPERATIONS.find((o) => o.id === op) ?? OPERATIONS[0],
    [op]
  );

  const zones = useMemo(() => {
    const bSet = new Set(preset.setB);
    const aSet = new Set(preset.setA);

    const onlyA = preset.setA.filter((x) => !bSet.has(x)).sort((x, y) => x - y);
    const inter = preset.setA.filter((x) => bSet.has(x)).sort((x, y) => x - y);
    const onlyB = preset.setB.filter((x) => !aSet.has(x)).sort((x, y) => x - y);

    let result: number[] = [];
    if (op === 'union') {
      result = Array.from(new Set([...preset.setA, ...preset.setB])).sort((x, y) => x - y);
    } else if (op === 'intersection') {
      result = inter;
    } else if (op === 'diffAB') {
      result = onlyA;
    } else if (op === 'diffBA') {
      result = onlyB;
    } else {
      result = [...onlyA, ...onlyB].sort((x, y) => x - y);
    }

    return { onlyA, inter, onlyB, result };
  }, [preset, op]);

  // Circle geometry in 460x280 viewBox
  const r = 98;
  const ax = 175;
  const bx = 285;
  const cy = 148;

  const onlyANodes = useMemo(() => layoutZoneItems(zones.onlyA, 126, cy, 34), [zones.onlyA]);
  const interNodes = useMemo(() => layoutZoneItems(zones.inter, 230, cy, 30), [zones.inter]);
  const onlyBNodes = useMemo(() => layoutZoneItems(zones.onlyB, 334, cy, 34), [zones.onlyB]);

  return (
    <div className="space-y-4">
      {/* Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
          Наборы из билетов:
        </span>
        {PRESETS.map((item) => {
          const active = item.id === presetId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setPresetId(item.id)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                active
                  ? 'border-indigo-500 bg-indigo-600 text-white shadow-xs'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500 dark:hover:bg-indigo-950/40'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Operation Buttons */}
      <div className="flex flex-wrap gap-2">
        {OPERATIONS.map((item) => {
          const active = item.id === op;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setOp(item.id)}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                active
                  ? 'border-cyan-500 bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-md shadow-indigo-500/20'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800'
              }`}
            >
              <MathFormula latex={item.latex} />
              <span className="opacity-90">{item.title}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Euler-Venn SVG */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-3 shadow-inner dark:border-slate-700/80 dark:bg-slate-950">
            <svg
              viewBox="0 0 460 280"
              className="mx-auto block h-auto w-full max-w-[480px] select-none"
              role="img"
              aria-label="Диаграмма Эйлера-Венна"
            >
              <defs>
                {/* Mask for A \ B */}
                <mask id="venn-mask-only-a">
                  <rect width="460" height="280" fill="black" />
                  <circle cx={ax} cy={cy} r={r} fill="white" />
                  <circle cx={bx} cy={cy} r={r} fill="black" />
                </mask>
                {/* Mask for B \ A */}
                <mask id="venn-mask-only-b">
                  <rect width="460" height="280" fill="black" />
                  <circle cx={bx} cy={cy} r={r} fill="white" />
                  <circle cx={ax} cy={cy} r={r} fill="black" />
                </mask>
                {/* Clip for A ∩ B */}
                <clipPath id="venn-clip-b">
                  <circle cx={bx} cy={cy} r={r} />
                </clipPath>
              </defs>

              {/* Universe frame */}
              <rect
                x={12}
                y={12}
                width={436}
                height={256}
                rx={16}
                className="fill-slate-50/70 stroke-slate-200 dark:fill-slate-900/40 dark:stroke-slate-800"
                strokeWidth={1.5}
              />
              <text
                x={26}
                y={34}
                className="fill-slate-400 dark:fill-slate-500 text-xs font-mono font-semibold"
              >
                U (универсум)
              </text>

              {/* Base faint circle fills */}
              <circle cx={ax} cy={cy} r={r} fill="#6366f1" fillOpacity={0.07} />
              <circle cx={bx} cy={cy} r={r} fill="#06b6d4" fillOpacity={0.07} />

              {/* Region 1: A \ B */}
              <circle
                cx={ax}
                cy={cy}
                r={r}
                mask="url(#venn-mask-only-a)"
                fill="#6366f1"
                className="transition-opacity duration-300"
                fillOpacity={opConfig.highlightOnlyA ? 0.34 : 0.02}
              />

              {/* Region 2: A ∩ B */}
              <circle
                cx={ax}
                cy={cy}
                r={r}
                clipPath="url(#venn-clip-b)"
                fill="#10b981"
                className="transition-opacity duration-300"
                fillOpacity={opConfig.highlightInter ? 0.42 : 0.02}
              />

              {/* Region 3: B \ A */}
              <circle
                cx={bx}
                cy={cy}
                r={r}
                mask="url(#venn-mask-only-b)"
                fill="#06b6d4"
                className="transition-opacity duration-300"
                fillOpacity={opConfig.highlightOnlyB ? 0.34 : 0.02}
              />

              {/* Crisp outlines */}
              <circle
                cx={ax}
                cy={cy}
                r={r}
                fill="none"
                stroke="#6366f1"
                strokeWidth={2.5}
                strokeOpacity={0.9}
              />
              <circle
                cx={bx}
                cy={cy}
                r={r}
                fill="none"
                stroke="#06b6d4"
                strokeWidth={2.5}
                strokeOpacity={0.9}
              />

              {/* Circle titles */}
              <text
                x={ax - 62}
                y={40}
                textAnchor="middle"
                className="fill-indigo-600 dark:fill-indigo-400 text-base font-bold"
              >
                A
              </text>
              <text
                x={bx + 62}
                y={40}
                textAnchor="middle"
                className="fill-cyan-600 dark:fill-cyan-400 text-base font-bold"
              >
                B
              </text>

              {/* Zone elements: A \ B */}
              {onlyANodes.map((node) => (
                <g
                  key={`a-${node.val}`}
                  className="transition-opacity duration-300"
                  opacity={opConfig.highlightOnlyA ? 1 : 0.32}
                >
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={13}
                    className={
                      opConfig.highlightOnlyA
                        ? 'fill-indigo-600 stroke-white dark:stroke-slate-900'
                        : 'fill-slate-200 dark:fill-slate-700'
                    }
                    strokeWidth={1.5}
                  />
                  <text
                    x={node.x}
                    y={node.y + 4}
                    textAnchor="middle"
                    className={`text-xs font-mono font-bold ${
                      opConfig.highlightOnlyA
                        ? 'fill-white'
                        : 'fill-slate-700 dark:fill-slate-300'
                    }`}
                  >
                    {node.val}
                  </text>
                </g>
              ))}

              {/* Zone elements: A ∩ B */}
              {interNodes.map((node) => (
                <g
                  key={`i-${node.val}`}
                  className="transition-opacity duration-300"
                  opacity={opConfig.highlightInter ? 1 : 0.32}
                >
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={13}
                    className={
                      opConfig.highlightInter
                        ? 'fill-emerald-600 stroke-white dark:stroke-slate-900'
                        : 'fill-slate-200 dark:fill-slate-700'
                    }
                    strokeWidth={1.5}
                  />
                  <text
                    x={node.x}
                    y={node.y + 4}
                    textAnchor="middle"
                    className={`text-xs font-mono font-bold ${
                      opConfig.highlightInter
                        ? 'fill-white'
                        : 'fill-slate-700 dark:fill-slate-300'
                    }`}
                  >
                    {node.val}
                  </text>
                </g>
              ))}

              {/* Zone elements: B \ A */}
              {onlyBNodes.map((node) => (
                <g
                  key={`b-${node.val}`}
                  className="transition-opacity duration-300"
                  opacity={opConfig.highlightOnlyB ? 1 : 0.32}
                >
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={13}
                    className={
                      opConfig.highlightOnlyB
                        ? 'fill-cyan-600 stroke-white dark:stroke-slate-900'
                        : 'fill-slate-200 dark:fill-slate-700'
                    }
                    strokeWidth={1.5}
                  />
                  <text
                    x={node.x}
                    y={node.y + 4}
                    textAnchor="middle"
                    className={`text-xs font-mono font-bold ${
                      opConfig.highlightOnlyB
                        ? 'fill-white'
                        : 'fill-slate-700 dark:fill-slate-300'
                    }`}
                  >
                    {node.val}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Result & Breakdown */}
        <div className="flex flex-col gap-3 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-700/80 dark:bg-slate-900/70">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <Layers className="h-4 w-4 text-indigo-500" />
              <span>Исходные множества</span>
            </div>
            <div className="space-y-1.5 text-sm text-slate-800 dark:text-slate-100">
              <div className="rounded-lg bg-white px-3 py-1.5 dark:bg-slate-950/60">
                <MathFormula latex={`A = ${formatSetLatex(preset.setA)}`} />
              </div>
              <div className="rounded-lg bg-white px-3 py-1.5 dark:bg-slate-950/60">
                <MathFormula latex={`B = ${formatSetLatex(preset.setB)}`} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-indigo-200 bg-indigo-50/80 p-4 dark:border-indigo-800/60 dark:bg-indigo-950/40">
            <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Результат операции ({opConfig.title})
            </div>
            <div className="my-2 overflow-x-auto rounded-lg bg-white px-3 py-2.5 text-base font-semibold text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white">
              <MathFormula latex={`${opConfig.latex} = ${formatSetLatex(zones.result)}`} />
            </div>
            <div className="flex items-center justify-between text-xs font-medium text-indigo-900 dark:text-indigo-200">
              <span>
                Мощность (число элементов):{' '}
                <MathFormula latex={`|${opConfig.latex}| = ${zones.result.length}`} />
              </span>
            </div>
            <p className="mt-2 border-t border-indigo-200/70 pt-2 text-xs text-slate-700 dark:border-indigo-800/50 dark:text-slate-300">
              <MathText text={opConfig.intuition} />
            </p>
          </div>

          {/* 3 Zones Breakdown */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg border border-indigo-200 bg-indigo-50/60 p-2 dark:border-indigo-800/40 dark:bg-indigo-950/30">
              <div className="font-semibold text-indigo-700 dark:text-indigo-300">
                Только A
              </div>
              <div className="mt-1 font-mono text-[11px] text-slate-700 dark:text-slate-200">
                {zones.onlyA.length ? `{${zones.onlyA.join(',')}}` : '∅'}
              </div>
            </div>
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-2 dark:border-emerald-800/40 dark:bg-emerald-950/30">
              <div className="font-semibold text-emerald-700 dark:text-emerald-300">
                Общее A∩B
              </div>
              <div className="mt-1 font-mono text-[11px] text-slate-700 dark:text-slate-200">
                {zones.inter.length ? `{${zones.inter.join(',')}}` : '∅'}
              </div>
            </div>
            <div className="rounded-lg border border-cyan-200 bg-cyan-50/60 p-2 dark:border-cyan-800/40 dark:bg-cyan-950/30">
              <div className="font-semibold text-cyan-700 dark:text-cyan-300">
                Только B
              </div>
              <div className="mt-1 font-mono text-[11px] text-slate-700 dark:text-slate-200">
                {zones.onlyB.length ? `{${zones.onlyB.join(',')}}` : '∅'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
