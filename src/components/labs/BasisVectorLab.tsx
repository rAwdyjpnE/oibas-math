import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { MathFormula, MathText } from '../MathText';

interface Vec2 {
  x: number;
  y: number;
}

interface BasisPreset {
  id: string;
  label: string;
  badge: string;
  e1: Vec2;
  e2: Vec2;
  target: Vec2;
}

const PRESETS: BasisPreset[] = [
  {
    id: 'standard',
    label: 'Стандартный базис',
    badge: 'ортонорм.',
    e1: { x: 1, y: 0 },
    e2: { x: 0, y: 1 },
    target: { x: 3, y: 2 },
  },
  {
    id: 'oblique',
    label: 'Косой базис',
    badge: 'det = 5',
    e1: { x: 2, y: 1 },
    e2: { x: -1, y: 2 },
    target: { x: 3, y: 4 },
  },
  {
    id: 'dependent',
    label: 'Линейно зависимые — НЕ базис!',
    badge: 'det = 0',
    e1: { x: 2, y: 1 },
    e2: { x: -4, y: -2 },
    target: { x: 3, y: 2 },
  },
];

const SVG_SIZE = 420;
const PAD = 30;
const RANGE = 5;
const SCALE = (SVG_SIZE - 2 * PAD) / (2 * RANGE); // 36px per unit
const CX = SVG_SIZE / 2;
const CY = SVG_SIZE / 2;

const toSvgX = (x: number): number => CX + x * SCALE;
const toSvgY = (y: number): number => CY - y * SCALE;

const formatNum = (val: number): string => {
  const clean = Math.abs(val) < 1e-9 ? 0 : val;
  return Number.isInteger(clean) ? String(clean) : clean.toFixed(2).replace(/\.?0+$/, '');
};

const formatTexNum = (val: number): string => {
  const clean = Math.abs(val) < 1e-9 ? 0 : val;
  return Number.isInteger(clean) ? String(clean) : clean.toFixed(2).replace(/\.?0+$/, '');
};

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  accentClass: string;
  onChange: (v: number) => void;
}

const SliderRow: React.FC<SliderRowProps> = ({
  label,
  value,
  min,
  max,
  step = 0.5,
  accentClass,
  onChange,
}) => (
  <label className="flex items-center gap-3 text-xs">
    <span className="w-12 shrink-0 font-mono font-medium text-slate-600 dark:text-slate-300">
      {label}
    </span>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className={`h-1.5 flex-1 cursor-pointer appearance-none rounded-lg bg-slate-200 dark:bg-slate-700 ${accentClass}`}
    />
    <span className="w-10 shrink-0 text-right font-mono font-semibold text-slate-800 dark:text-slate-100">
      {formatNum(value)}
    </span>
  </label>
);

export const BasisVectorLab: React.FC = () => {
  const [e1, setE1] = useState<Vec2>({ x: 2, y: 1 });
  const [e2, setE2] = useState<Vec2>({ x: -1, y: 2 });
  const [target, setTarget] = useState<Vec2>({ x: 3, y: 4 });

  const applyPreset = (preset: BasisPreset) => {
    setE1({ ...preset.e1 });
    setE2({ ...preset.e2 });
    setTarget({ ...preset.target });
  };

  const mathData = useMemo(() => {
    const det = e1.x * e2.y - e2.x * e1.y;
    const isDependent = Math.abs(det) < 1e-9;

    let c1 = 0;
    let c2 = 0;
    if (!isDependent) {
      c1 = (e2.y * target.x - e2.x * target.y) / det;
      c2 = (-e1.y * target.x + e1.x * target.y) / det;
    }

    const comp1 = { x: c1 * e1.x, y: c1 * e1.y };
    const comp2 = { x: c2 * e2.x, y: c2 * e2.y };

    return {
      det,
      area: Math.abs(det),
      isDependent,
      c1,
      c2,
      comp1,
      comp2,
    };
  }, [e1, e2, target]);

  const ticks = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5];

  const parallelogramPoints = [
    `${toSvgX(0)},${toSvgY(0)}`,
    `${toSvgX(e1.x)},${toSvgY(e1.y)}`,
    `${toSvgX(e1.x + e2.x)},${toSvgY(e1.y + e2.y)}`,
    `${toSvgX(e2.x)},${toSvgY(e2.y)}`,
  ].join(' ');

  const transitionMatrixLatex = `T = \\begin{pmatrix} ${formatTexNum(e1.x)} & ${formatTexNum(e2.x)} \\\\ ${formatTexNum(e1.y)} & ${formatTexNum(e2.y)} \\end{pmatrix}`;

  const coordsLatex = !mathData.isDependent
    ? `X' = T^{-1}X = \\begin{pmatrix} ${formatTexNum(mathData.c1)} \\\\ ${formatTexNum(mathData.c2)} \\end{pmatrix}`
    : '';

  const decompLatex = !mathData.isDependent
    ? `\\vec{x} = (${formatTexNum(mathData.c1)})\\vec{e}_1 + (${formatTexNum(mathData.c2)})\\vec{e}_2`
    : '';

  return (
    <div className="space-y-4">
      {/* Presets bar */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
          Пресеты:
        </span>
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => applyPreset(preset)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500 dark:hover:bg-indigo-950/50"
          >
            <span>{preset.label}</span>
            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-slate-700 dark:text-slate-300">
              {preset.badge}
            </span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => applyPreset(PRESETS[0])}
          className="ml-auto inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          title="Сбросить"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Сброс
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* SVG Plane */}
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-inner dark:border-slate-700/80 dark:bg-slate-950">
            <svg
              viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
              className="mx-auto block h-auto w-full max-w-[440px] select-none"
              role="img"
              aria-label="Интерактивная координатная плоскость базиса"
            >
              <defs>
                <marker
                  id="arrow-e1"
                  viewBox="0 0 10 10"
                  refX="8.5"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#06b6d4" />
                </marker>
                <marker
                  id="arrow-e2"
                  viewBox="0 0 10 10"
                  refX="8.5"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#8b5cf6" />
                </marker>
                <marker
                  id="arrow-target"
                  viewBox="0 0 10 10"
                  refX="8.5"
                  refY="5"
                  markerWidth="6.5"
                  markerHeight="6.5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f59e0b" />
                </marker>
                <clipPath id="basis-plot-clip">
                  <rect x={PAD - 10} y={PAD - 10} width={SVG_SIZE - 2 * PAD + 20} height={SVG_SIZE - 2 * PAD + 20} />
                </clipPath>
              </defs>

              {/* Grid lines */}
              {Array.from({ length: 11 }, (_, i) => i - 5).map((n) => (
                <g key={n}>
                  <line
                    x1={toSvgX(n)}
                    y1={PAD}
                    x2={toSvgX(n)}
                    y2={SVG_SIZE - PAD}
                    className={
                      n === 0
                        ? 'stroke-slate-400 dark:stroke-slate-500'
                        : 'stroke-slate-200/80 dark:stroke-slate-800'
                    }
                    strokeWidth={n === 0 ? 1.5 : 1}
                  />
                  <line
                    x1={PAD}
                    y1={toSvgY(n)}
                    x2={SVG_SIZE - PAD}
                    y2={toSvgY(n)}
                    className={
                      n === 0
                        ? 'stroke-slate-400 dark:stroke-slate-500'
                        : 'stroke-slate-200/80 dark:stroke-slate-800'
                    }
                    strokeWidth={n === 0 ? 1.5 : 1}
                  />
                </g>
              ))}

              {/* Axis labels */}
              {ticks.map((n) => (
                <g key={`lbl-${n}`} className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono">
                  <text x={toSvgX(n)} y={CY + 13} textAnchor="middle">
                    {n}
                  </text>
                  <text x={CX - 8} y={toSvgY(n) + 3.5} textAnchor="end">
                    {n}
                  </text>
                </g>
              ))}
              <text x={SVG_SIZE - PAD + 10} y={CY + 4} className="fill-slate-500 dark:fill-slate-400 text-xs font-semibold">
                x
              </text>
              <text x={CX + 8} y={PAD - 6} className="fill-slate-500 dark:fill-slate-400 text-xs font-semibold">
                y
              </text>

              <g clipPath="url(#basis-plot-clip)">
                {/* Parallelogram spanned by e1, e2 */}
                <polygon
                  points={parallelogramPoints}
                  fill={mathData.isDependent ? 'rgba(244, 63, 94, 0.14)' : 'rgba(6, 182, 212, 0.13)'}
                  stroke={mathData.isDependent ? '#f43f5e' : '#06b6d4'}
                  strokeOpacity={0.45}
                  strokeWidth={1.25}
                  strokeDasharray="4 3"
                />

                {/* Parallelogram decomposition guide lines */}
                {!mathData.isDependent && (
                  <g>
                    <line
                      x1={toSvgX(0)}
                      y1={toSvgY(0)}
                      x2={toSvgX(mathData.comp1.x)}
                      y2={toSvgY(mathData.comp1.y)}
                      stroke="#06b6d4"
                      strokeWidth={2}
                      strokeDasharray="5 4"
                      strokeOpacity={0.65}
                    />
                    <line
                      x1={toSvgX(0)}
                      y1={toSvgY(0)}
                      x2={toSvgX(mathData.comp2.x)}
                      y2={toSvgY(mathData.comp2.y)}
                      stroke="#8b5cf6"
                      strokeWidth={2}
                      strokeDasharray="5 4"
                      strokeOpacity={0.65}
                    />
                    <line
                      x1={toSvgX(mathData.comp1.x)}
                      y1={toSvgY(mathData.comp1.y)}
                      x2={toSvgX(target.x)}
                      y2={toSvgY(target.y)}
                      stroke="#8b5cf6"
                      strokeWidth={1.5}
                      strokeDasharray="3 3"
                      strokeOpacity={0.75}
                    />
                    <line
                      x1={toSvgX(mathData.comp2.x)}
                      y1={toSvgY(mathData.comp2.y)}
                      x2={toSvgX(target.x)}
                      y2={toSvgY(target.y)}
                      stroke="#06b6d4"
                      strokeWidth={1.5}
                      strokeDasharray="3 3"
                      strokeOpacity={0.75}
                    />
                    <circle
                      cx={toSvgX(mathData.comp1.x)}
                      cy={toSvgY(mathData.comp1.y)}
                      r={3.5}
                      fill="#06b6d4"
                    />
                    <circle
                      cx={toSvgX(mathData.comp2.x)}
                      cy={toSvgY(mathData.comp2.y)}
                      r={3.5}
                      fill="#8b5cf6"
                    />
                  </g>
                )}

                {/* Vector e1 */}
                {(e1.x !== 0 || e1.y !== 0) && (
                  <line
                    x1={toSvgX(0)}
                    y1={toSvgY(0)}
                    x2={toSvgX(e1.x)}
                    y2={toSvgY(e1.y)}
                    stroke="#06b6d4"
                    strokeWidth={3}
                    markerEnd="url(#arrow-e1)"
                  />
                )}

                {/* Vector e2 */}
                {(e2.x !== 0 || e2.y !== 0) && (
                  <line
                    x1={toSvgX(0)}
                    y1={toSvgY(0)}
                    x2={toSvgX(e2.x)}
                    y2={toSvgY(e2.y)}
                    stroke="#8b5cf6"
                    strokeWidth={3}
                    markerEnd="url(#arrow-e2)"
                  />
                )}

                {/* Target vector x */}
                {(target.x !== 0 || target.y !== 0) && (
                  <line
                    x1={toSvgX(0)}
                    y1={toSvgY(0)}
                    x2={toSvgX(target.x)}
                    y2={toSvgY(target.y)}
                    stroke="#f59e0b"
                    strokeWidth={3.2}
                    markerEnd="url(#arrow-target)"
                  />
                )}

                {/* Vector labels */}
                <text
                  x={toSvgX(e1.x) + 8}
                  y={toSvgY(e1.y) - 6}
                  className="fill-cyan-600 dark:fill-cyan-400 text-xs font-bold"
                >
                  e₁({formatNum(e1.x)};{formatNum(e1.y)})
                </text>
                <text
                  x={toSvgX(e2.x) + 8}
                  y={toSvgY(e2.y) - 6}
                  className="fill-violet-600 dark:fill-violet-400 text-xs font-bold"
                >
                  e₂({formatNum(e2.x)};{formatNum(e2.y)})
                </text>
                <text
                  x={toSvgX(target.x) + 8}
                  y={toSvgY(target.y) + 14}
                  className="fill-amber-600 dark:fill-amber-400 text-xs font-bold"
                >
                  x({formatNum(target.x)};{formatNum(target.y)})
                </text>
              </g>

              {/* Origin dot */}
              <circle cx={CX} cy={CY} r={3.5} className="fill-slate-700 dark:fill-slate-200" />
            </svg>

            {/* Legend */}
            <div className="mt-1 flex flex-wrap justify-center gap-4 px-2 pb-1 text-xs text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-cyan-500" />
                Базисный <MathFormula latex="\\vec{e}_1" />
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
                Базисный <MathFormula latex="\\vec{e}_2" />
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                Целевой <MathFormula latex="\\vec{x}" />
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs border border-cyan-500 bg-cyan-500/20" />
                Площадь = <MathFormula latex="| \\det T |" />
              </span>
            </div>
          </div>
        </div>

        {/* Sliders & Math Readout */}
        <div className="flex flex-col gap-3.5 lg:col-span-5">
          {/* Vector controls */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-700/80 dark:bg-slate-900/70">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                <span>Вектор e₁</span>
                <span className="font-mono">({formatNum(e1.x)}; {formatNum(e1.y)})</span>
              </div>
              <div className="space-y-1.5">
                <SliderRow
                  label="e₁x"
                  value={e1.x}
                  min={-4}
                  max={4}
                  accentClass="accent-cyan-500"
                  onChange={(x) => setE1((p) => ({ ...p, x }))}
                />
                <SliderRow
                  label="e₁y"
                  value={e1.y}
                  min={-4}
                  max={4}
                  accentClass="accent-cyan-500"
                  onChange={(y) => setE1((p) => ({ ...p, y }))}
                />
              </div>
            </div>

            <div className="border-t border-slate-200 pt-2.5 dark:border-slate-700/70">
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-violet-700 dark:text-violet-400">
                <span>Вектор e₂</span>
                <span className="font-mono">({formatNum(e2.x)}; {formatNum(e2.y)})</span>
              </div>
              <div className="space-y-1.5">
                <SliderRow
                  label="e₂x"
                  value={e2.x}
                  min={-4}
                  max={4}
                  accentClass="accent-violet-500"
                  onChange={(x) => setE2((p) => ({ ...p, x }))}
                />
                <SliderRow
                  label="e₂y"
                  value={e2.y}
                  min={-4}
                  max={4}
                  accentClass="accent-violet-500"
                  onChange={(y) => setE2((p) => ({ ...p, y }))}
                />
              </div>
            </div>

            <div className="border-t border-slate-200 pt-2.5 dark:border-slate-700/70">
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-amber-700 dark:text-amber-400">
                <span>Целевой вектор x</span>
                <span className="font-mono">({formatNum(target.x)}; {formatNum(target.y)})</span>
              </div>
              <div className="space-y-1.5">
                <SliderRow
                  label="x₁"
                  value={target.x}
                  min={-4}
                  max={4}
                  accentClass="accent-amber-500"
                  onChange={(x) => setTarget((p) => ({ ...p, x }))}
                />
                <SliderRow
                  label="x₂"
                  value={target.y}
                  min={-4}
                  max={4}
                  accentClass="accent-amber-500"
                  onChange={(y) => setTarget((p) => ({ ...p, y }))}
                />
              </div>
            </div>
          </div>

          {/* Determinant & Status */}
          {mathData.isDependent ? (
            <div className="rounded-xl border border-rose-400/70 bg-rose-50 p-4 text-rose-900 shadow-[0_0_24px_rgba(244,63,94,0.22)] dark:border-rose-500/70 dark:bg-rose-950/50 dark:text-rose-100">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                <div className="space-y-1.5 text-sm">
                  <p className="font-bold">
                    <MathText text="Векторы коллинеарны ($\det = 0$)! Они линейно зависимы и НЕ образуют базис!" />
                  </p>
                  <p className="text-xs text-rose-700 dark:text-rose-300">
                    Параллелограмм схлопнулся в отрезок (площадь = 0). Матрица перехода вырождена, обратную матрицу <MathFormula latex="T^{-1}" /> найти нельзя.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 dark:border-emerald-800/60 dark:bg-emerald-950/30">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Базис существует! Площадь параллелограмма: {formatNum(mathData.area)}</span>
              </div>

              <div className="rounded-lg bg-white/90 px-3 py-2 text-xs text-slate-800 shadow-xs dark:bg-slate-900/90 dark:text-slate-100">
                <div className="mb-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Определитель матрицы перехода:
                </div>
                <MathFormula
                  latex={`\\det(T) = (${formatTexNum(e1.x)})(${formatTexNum(e2.y)}) - (${formatTexNum(e2.x)})(${formatTexNum(e1.y)}) = ${formatTexNum(mathData.det)} \\neq 0`}
                />
              </div>

              <div className="rounded-lg bg-white/90 px-3 py-2 text-xs text-slate-800 shadow-xs dark:bg-slate-900/90 dark:text-slate-100">
                <div className="mb-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Матрица перехода (столбцы — новые базисные векторы) и новые координаты:
                </div>
                <div className="flex flex-wrap items-center justify-around gap-2">
                  <MathFormula latex={transitionMatrixLatex} />
                  <MathFormula latex={coordsLatex} />
                </div>
              </div>

              <div className="rounded-lg bg-amber-50/90 px-3 py-2 text-xs font-medium text-amber-950 dark:bg-amber-950/40 dark:text-amber-200">
                <MathFormula latex={decompLatex} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
