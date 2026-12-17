import React, { useMemo, useState } from 'react';
import { Compass, GitCommitHorizontal, Sparkles } from 'lucide-react';
import { MathFormula } from '../MathText';

type MainTab = 'lines' | 'conics';
type LineSubMode = 'segment' | 'parallelPerp';
type ConicType = 'circle' | 'ellipse' | 'hyperbola' | 'parabola';

const SVG_SIZE = 420;
const PAD = 30;
const RANGE = 6; // -6..6
const SCALE = (SVG_SIZE - 2 * PAD) / (2 * RANGE); // 30px per unit
const CX = SVG_SIZE / 2;
const CY = SVG_SIZE / 2;

const toSvgX = (x: number): number => CX + x * SCALE;
const toSvgY = (y: number): number => CY - y * SCALE;

const fmt = (v: number): string => {
  const c = Math.abs(v) < 1e-9 ? 0 : v;
  return Number.isInteger(c) ? String(c) : c.toFixed(2).replace(/\.?0+$/, '');
};

const formatGeneralLine = (a: number, b: number, c: number): string => {
  const parts: string[] = [];
  if (Math.abs(a) > 1e-9) {
    parts.push(a === 1 ? 'x' : a === -1 ? '-x' : `${fmt(a)}x`);
  }
  if (Math.abs(b) > 1e-9) {
    const sign = b > 0 && parts.length > 0 ? '+' : '';
    const coef = b === 1 ? '' : b === -1 ? '-' : fmt(b);
    parts.push(`${sign}${coef}y`);
  }
  if (Math.abs(c) > 1e-9 || parts.length === 0) {
    const sign = c > 0 && parts.length > 0 ? '+' : '';
    parts.push(`${sign}${fmt(c)}`);
  }
  return `${parts.join(' ')} = 0`;
};

const clipLineToBox = (
  a: number,
  b: number,
  c: number,
  bound: number
): { x1: number; y1: number; x2: number; y2: number } | null => {
  const pts: Array<{ x: number; y: number }> = [];
  if (Math.abs(b) > 1e-9) {
    const yLeft = (-c - a * -bound) / b;
    if (yLeft >= -bound - 1e-6 && yLeft <= bound + 1e-6) pts.push({ x: -bound, y: yLeft });
    const yRight = (-c - a * bound) / b;
    if (yRight >= -bound - 1e-6 && yRight <= bound + 1e-6) pts.push({ x: bound, y: yRight });
  }
  if (Math.abs(a) > 1e-9) {
    const xBottom = (-c - b * -bound) / a;
    if (xBottom > -bound + 1e-6 && xBottom < bound - 1e-6) pts.push({ x: xBottom, y: -bound });
    const xTop = (-c - b * bound) / a;
    if (xTop > -bound + 1e-6 && xTop < bound - 1e-6) pts.push({ x: xTop, y: bound });
  }
  if (pts.length < 2) return null;
  return { x1: pts[0].x, y1: pts[0].y, x2: pts[1].x, y2: pts[1].y };
};

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  accent?: string;
  onChange: (v: number) => void;
}

const SliderControl: React.FC<SliderProps> = ({
  label,
  value,
  min,
  max,
  step = 0.5,
  accent = 'accent-indigo-500',
  onChange,
}) => (
  <label className="flex items-center gap-2.5 text-xs">
    <span className="w-11 shrink-0 font-mono font-semibold text-slate-600 dark:text-slate-300">
      {label}
    </span>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className={`h-1.5 flex-1 cursor-pointer appearance-none rounded-lg bg-slate-200 dark:bg-slate-700 ${accent}`}
    />
    <span className="w-10 shrink-0 text-right font-mono font-semibold text-slate-800 dark:text-slate-100">
      {fmt(value)}
    </span>
  </label>
);

export const AnalyticGeomLab: React.FC = () => {
  const [mainTab, setMainTab] = useState<MainTab>('lines');

  // Tab 1 state: Segment & Vector vs Parallel/Perp Lines
  const [lineSubMode, setLineSubMode] = useState<LineSubMode>('segment');
  const [ax, setAx] = useState<number>(1);
  const [ay, setAy] = useState<number>(-2);
  const [bx, setBx] = useState<number>(4);
  const [by, setBy] = useState<number>(2);
  const [lambda, setLambda] = useState<number>(0.5); // 0.5 => ratio 1:2

  // Parallel & Perp state: Ax + By + C = 0 and point M(mx, my)
  const [lineA, setLineA] = useState<number>(3);
  const [lineB, setLineB] = useState<number>(-1);
  const [lineC, setLineC] = useState<number>(4);
  const [mx, setMx] = useState<number>(2);
  const [my, setMy] = useState<number>(-1);

  // Tab 2 state: Conics
  const [conic, setConic] = useState<ConicType>('ellipse');
  const [x0, setX0] = useState<number>(0);
  const [y0, setY0] = useState<number>(0);
  const [radius, setRadius] = useState<number>(3);
  const [semiA, setSemiA] = useState<number>(5);
  const [semiB, setSemiB] = useState<number>(3);
  const [parabP, setParabP] = useState<number>(2);

  // Segment math
  const segmentData = useMemo(() => {
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy);
    const mxPt = (ax + lambda * bx) / (1 + lambda);
    const myPt = (ay + lambda * by) / (1 + lambda);
    const midX = (ax + bx) / 2;
    const midY = (ay + by) / 2;
    return { dx, dy, len, mxPt, myPt, midX, midY };
  }, [ax, ay, bx, by, lambda]);

  // Parallel / Perpendicular lines math
  const lineData = useMemo(() => {
    const valid = Math.abs(lineA) > 1e-9 || Math.abs(lineB) > 1e-9;
    const baseSeg = valid ? clipLineToBox(lineA, lineB, lineC, RANGE) : null;

    // Parallel: A(x - mx) + B(y - my) = 0 => Ax + By - (A*mx + B*my) = 0
    const parC = -(lineA * mx + lineB * my);
    const parSeg = valid ? clipLineToBox(lineA, lineB, parC, RANGE) : null;

    // Perpendicular: B(x - mx) - A(y - my) = 0 => Bx - Ay - (B*mx - A*my) = 0
    const perpA = lineB;
    const perpB = -lineA;
    const perpC = -(perpA * mx + perpB * my);
    const perpSeg = valid ? clipLineToBox(perpA, perpB, perpC, RANGE) : null;

    return {
      valid,
      baseSeg,
      parC,
      parSeg,
      perpA,
      perpB,
      perpC,
      perpSeg,
    };
  }, [lineA, lineB, lineC, mx, my]);

  // Conic SVG paths
  const conicPaths = useMemo(() => {
    if (conic === 'hyperbola') {
      const rightPts: string[] = [];
      const leftPts: string[] = [];
      const steps = 80;
      const tMax = 2.1;
      for (let i = 0; i <= steps; i++) {
        const t = -tMax + (2 * tMax * i) / steps;
        const xr = x0 + semiA * Math.cosh(t);
        const xl = x0 - semiA * Math.cosh(t);
        const y = y0 + semiB * Math.sinh(t);
        rightPts.push(`${i === 0 ? 'M' : 'L'} ${toSvgX(xr).toFixed(2)} ${toSvgY(y).toFixed(2)}`);
        leftPts.push(`${i === 0 ? 'M' : 'L'} ${toSvgX(xl).toFixed(2)} ${toSvgY(y).toFixed(2)}`);
      }
      const cFocus = Math.hypot(semiA, semiB);
      return {
        rightPath: rightPts.join(' '),
        leftPath: leftPts.join(' '),
        cFocus,
      };
    }

    if (conic === 'parabola') {
      const pts: string[] = [];
      const steps = 90;
      const yMax = 5.8;
      for (let i = 0; i <= steps; i++) {
        const y = -yMax + (2 * yMax * i) / steps;
        const x = (y * y) / (2 * parabP);
        pts.push(`${i === 0 ? 'M' : 'L'} ${toSvgX(x).toFixed(2)} ${toSvgY(y).toFixed(2)}`);
      }
      return {
        parabPath: pts.join(' '),
        focusX: parabP / 2,
        directrixX: -parabP / 2,
      };
    }

    if (conic === 'ellipse') {
      const cFocus = Math.sqrt(Math.abs(semiA * semiA - semiB * semiB));
      return { cFocus };
    }

    return {};
  }, [conic, x0, y0, semiA, semiB, parabP]);

  const gridNums = Array.from({ length: RANGE * 2 + 1 }, (_, i) => i - RANGE);
  const labelTicks = [-6, -4, -2, 2, 4, 6];

  const applyTicket11Preset = (which: 'circle' | 'ellipse' | 'hyperbola' | 'parabola') => {
    setX0(0);
    setY0(0);
    if (which === 'circle') {
      setConic('circle');
      setRadius(3);
    } else if (which === 'ellipse') {
      setConic('ellipse');
      setSemiA(5);
      setSemiB(3);
    } else if (which === 'hyperbola') {
      setConic('hyperbola');
      setSemiA(2);
      setSemiB(3);
    } else {
      setConic('parabola');
      setParabP(2);
    }
  };

  return (
    <div className="space-y-4">
      {/* Main Sub-tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setMainTab('lines')}
          className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
            mainTab === 'lines'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <GitCommitHorizontal className="h-4 w-4" />
          Прямые и отрезок (Билеты 7–10)
        </button>
        <button
          type="button"
          onClick={() => setMainTab('conics')}
          className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
            mainTab === 'conics'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <Compass className="h-4 w-4" />
          Кривые 2-го порядка (Билет 11)
        </button>
      </div>

      {mainTab === 'lines' ? (
        <div className="space-y-4">
          {/* Sub-mode + Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setLineSubMode('segment');
                setAx(1);
                setAy(-2);
                setBx(4);
                setBy(2);
                setLambda(0.5);
              }}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                lineSubMode === 'segment'
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              Билет №7: Вектор AB и |AB|
            </button>
            <button
              type="button"
              onClick={() => {
                setLineSubMode('segment');
                setAx(-2);
                setAy(1);
                setBx(4);
                setBy(4);
                setLambda(0.5);
              }}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                lineSubMode === 'segment' && ax === -2 && bx === 4
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              Билет №8: Деление 1:2
            </button>
            <button
              type="button"
              onClick={() => {
                setLineSubMode('parallelPerp');
                setLineA(3);
                setLineB(-1);
                setLineC(4);
                setMx(2);
                setMy(-1);
              }}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                lineSubMode === 'parallelPerp'
                  ? 'border-cyan-500 bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              Билеты №9–10: 3x−y+4=0 и M(2;−1)
            </button>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            {/* SVG */}
            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-inner dark:border-slate-700/80 dark:bg-slate-950">
                <svg
                  viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
                  className="mx-auto block h-auto w-full max-w-[440px] select-none"
                  role="img"
                  aria-label="График аналитической геометрии"
                >
                  <defs>
                    <marker
                      id="geom-arrow-ab"
                      viewBox="0 0 10 10"
                      refX="8.5"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#6366f1" />
                    </marker>
                    <clipPath id="geom-lines-clip">
                      <rect x={PAD} y={PAD} width={SVG_SIZE - 2 * PAD} height={SVG_SIZE - 2 * PAD} />
                    </clipPath>
                  </defs>

                  {/* Grid */}
                  {gridNums.map((n) => (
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

                  {labelTicks.map((n) => (
                    <g key={`t-${n}`} className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono">
                      <text x={toSvgX(n)} y={CY + 13} textAnchor="middle">
                        {n}
                      </text>
                      <text x={CX - 8} y={toSvgY(n) + 3.5} textAnchor="end">
                        {n}
                      </text>
                    </g>
                  ))}

                  <g clipPath="url(#geom-lines-clip)">
                    {lineSubMode === 'segment' ? (
                      <g>
                        {/* Right triangle legs for distance */}
                        <line
                          x1={toSvgX(ax)}
                          y1={toSvgY(ay)}
                          x2={toSvgX(bx)}
                          y2={toSvgY(ay)}
                          stroke="#94a3b8"
                          strokeWidth={1.5}
                          strokeDasharray="4 3"
                        />
                        <line
                          x1={toSvgX(bx)}
                          y1={toSvgY(ay)}
                          x2={toSvgX(bx)}
                          y2={toSvgY(by)}
                          stroke="#94a3b8"
                          strokeWidth={1.5}
                          strokeDasharray="4 3"
                        />
                        {/* Vector AB */}
                        <line
                          x1={toSvgX(ax)}
                          y1={toSvgY(ay)}
                          x2={toSvgX(bx)}
                          y2={toSvgY(by)}
                          stroke="#6366f1"
                          strokeWidth={3}
                          markerEnd="url(#geom-arrow-ab)"
                        />
                        {/* Point A */}
                        <circle cx={toSvgX(ax)} cy={toSvgY(ay)} r={5} fill="#06b6d4" stroke="#fff" strokeWidth={1.5} />
                        <text x={toSvgX(ax) - 6} y={toSvgY(ay) - 10} className="fill-cyan-600 dark:fill-cyan-400 text-xs font-bold">
                          A({fmt(ax)};{fmt(ay)})
                        </text>
                        {/* Point B */}
                        <circle cx={toSvgX(bx)} cy={toSvgY(by)} r={5} fill="#6366f1" stroke="#fff" strokeWidth={1.5} />
                        <text x={toSvgX(bx) + 6} y={toSvgY(by) - 8} className="fill-indigo-600 dark:fill-indigo-400 text-xs font-bold">
                          B({fmt(bx)};{fmt(by)})
                        </text>
                        {/* Division point M */}
                        <circle
                          cx={toSvgX(segmentData.mxPt)}
                          cy={toSvgY(segmentData.myPt)}
                          r={6}
                          fill="#10b981"
                          stroke="#fff"
                          strokeWidth={2}
                        />
                        <text
                          x={toSvgX(segmentData.mxPt) + 8}
                          y={toSvgY(segmentData.myPt) + 15}
                          className="fill-emerald-600 dark:fill-emerald-400 text-xs font-bold"
                        >
                          M({fmt(segmentData.mxPt)};{fmt(segmentData.myPt)})
                        </text>
                      </g>
                    ) : (
                      <g>
                        {lineData.baseSeg && (
                          <line
                            x1={toSvgX(lineData.baseSeg.x1)}
                            y1={toSvgY(lineData.baseSeg.y1)}
                            x2={toSvgX(lineData.baseSeg.x2)}
                            y2={toSvgY(lineData.baseSeg.y2)}
                            stroke="#6366f1"
                            strokeWidth={2.7}
                          />
                        )}
                        {lineData.parSeg && (
                          <line
                            x1={toSvgX(lineData.parSeg.x1)}
                            y1={toSvgY(lineData.parSeg.y1)}
                            x2={toSvgX(lineData.parSeg.x2)}
                            y2={toSvgY(lineData.parSeg.y2)}
                            stroke="#10b981"
                            strokeWidth={2.4}
                            strokeDasharray="6 3"
                          />
                        )}
                        {lineData.perpSeg && (
                          <line
                            x1={toSvgX(lineData.perpSeg.x1)}
                            y1={toSvgY(lineData.perpSeg.y1)}
                            x2={toSvgX(lineData.perpSeg.x2)}
                            y2={toSvgY(lineData.perpSeg.y2)}
                            stroke="#f59e0b"
                            strokeWidth={2.4}
                          />
                        )}
                        {/* Point M */}
                        <circle cx={toSvgX(mx)} cy={toSvgY(my)} r={6} fill="#f43f5e" stroke="#fff" strokeWidth={2} />
                        <text x={toSvgX(mx) + 8} y={toSvgY(my) - 8} className="fill-rose-600 dark:fill-rose-400 text-xs font-bold">
                          M({fmt(mx)};{fmt(my)})
                        </text>
                      </g>
                    )}
                  </g>
                </svg>
              </div>
            </div>

            {/* Controls & Equations */}
            <div className="flex flex-col gap-3 lg:col-span-5">
              {lineSubMode === 'segment' ? (
                <>
                  <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-700/80 dark:bg-slate-900/70">
                    <div className="text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                      Точка A({fmt(ax)}; {fmt(ay)})
                    </div>
                    <SliderControl label="x_A" value={ax} min={-5} max={5} accent="accent-cyan-500" onChange={setAx} />
                    <SliderControl label="y_A" value={ay} min={-5} max={5} accent="accent-cyan-500" onChange={setAy} />

                    <div className="border-t border-slate-200 pt-2 text-xs font-semibold text-indigo-700 dark:border-slate-700/70 dark:text-indigo-400">
                      Точка B({fmt(bx)}; {fmt(by)})
                    </div>
                    <SliderControl label="x_B" value={bx} min={-5} max={5} accent="accent-indigo-500" onChange={setBx} />
                    <SliderControl label="y_B" value={by} min={-5} max={5} accent="accent-indigo-500" onChange={setBy} />

                    <div className="border-t border-slate-200 pt-2 dark:border-slate-700/70">
                      <div className="mb-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        Отношение деления отрезка (AM : MB):
                      </div>
                      <div className="flex gap-1.5">
                        {[
                          { val: 1, label: '1 : 1 (середина)' },
                          { val: 0.5, label: '1 : 2 (λ=1/2)' },
                          { val: 2, label: '2 : 1 (λ=2)' },
                        ].map((opt) => (
                          <button
                            key={opt.val}
                            type="button"
                            onClick={() => setLambda(opt.val)}
                            className={`flex-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
                              lambda === opt.val
                                ? 'border-emerald-500 bg-emerald-600 text-white'
                                : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 text-xs dark:border-indigo-800/60 dark:bg-indigo-950/30">
                    <div className="rounded-lg bg-white px-3 py-2 dark:bg-slate-900">
                      <MathFormula
                        latex={`\\vec{AB} = (${fmt(bx)} - (${fmt(ax)});\\, ${fmt(by)} - (${fmt(ay)})) = (${fmt(segmentData.dx)};\\, ${fmt(segmentData.dy)})`}
                      />
                    </div>
                    <div className="rounded-lg bg-white px-3 py-2 dark:bg-slate-900">
                      <MathFormula
                        latex={`|AB| = \\sqrt{(${fmt(segmentData.dx)})^2 + (${fmt(segmentData.dy)})^2} = \\sqrt{${fmt(segmentData.dx * segmentData.dx + segmentData.dy * segmentData.dy)}} \\approx ${fmt(segmentData.len)}`}
                      />
                    </div>
                    <div className="rounded-lg bg-emerald-50 px-3 py-2 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
                      <MathFormula
                        latex={`M = \\left(${fmt(segmentData.mxPt)};\\, ${fmt(segmentData.myPt)}\\right), \\quad \\text{середина } C = (${fmt(segmentData.midX)};\\, ${fmt(segmentData.midY)})`}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-700/80 dark:bg-slate-900/70">
                    <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-400">
                      Исходная прямая Ax + By + C = 0
                    </div>
                    <SliderControl label="A" value={lineA} min={-4} max={4} step={1} onChange={setLineA} />
                    <SliderControl label="B" value={lineB} min={-4} max={4} step={1} onChange={setLineB} />
                    <SliderControl label="C" value={lineC} min={-5} max={5} step={1} onChange={setLineC} />

                    <div className="border-t border-slate-200 pt-2 text-xs font-semibold text-rose-700 dark:border-slate-700/70 dark:text-rose-400">
                      Точка M({fmt(mx)}; {fmt(my)})
                    </div>
                    <SliderControl label="x_M" value={mx} min={-5} max={5} accent="accent-rose-500" onChange={setMx} />
                    <SliderControl label="y_M" value={my} min={-5} max={5} accent="accent-rose-500" onChange={setMy} />
                  </div>

                  <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-slate-700 dark:bg-slate-900/70">
                    <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 dark:bg-slate-950/60">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-indigo-500" />
                      <div>
                        <div className="text-[11px] text-slate-500">Исходная прямая:</div>
                        <MathFormula latex={formatGeneralLine(lineA, lineB, lineC)} />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 dark:bg-slate-950/60">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500" />
                      <div>
                        <div className="text-[11px] text-emerald-600 dark:text-emerald-400">
                          Параллельная через M (тот же вектор нормали):
                        </div>
                        <MathFormula latex={formatGeneralLine(lineA, lineB, lineData.parC)} />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 dark:bg-slate-950/60">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500" />
                      <div>
                        <div className="text-[11px] text-amber-600 dark:text-amber-400">
                          Перпендикулярная через M (k₁·k₂ = −1):
                        </div>
                        <MathFormula latex={formatGeneralLine(lineData.perpA, lineData.perpB, lineData.perpC)} />
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* TAB 2: CONICS */
        <div className="space-y-4">
          {/* Curve buttons & Ticket 11 presets */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
              Билет №11 и пресеты:
            </span>
            <button
              type="button"
              onClick={() => applyTicket11Preset('circle')}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                conic === 'circle'
                  ? 'border-indigo-500 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              11а: Окружность x²+y²=9
            </button>
            <button
              type="button"
              onClick={() => applyTicket11Preset('ellipse')}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                conic === 'ellipse'
                  ? 'border-indigo-500 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              11б: Эллипс x²/25+y²/9=1
            </button>
            <button
              type="button"
              onClick={() => applyTicket11Preset('hyperbola')}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                conic === 'hyperbola'
                  ? 'border-indigo-500 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              11в: Гипербола x²/4−y²/9=1
            </button>
            <button
              type="button"
              onClick={() => applyTicket11Preset('parabola')}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                conic === 'parabola'
                  ? 'border-indigo-500 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              Парабола y²=4x
            </button>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            {/* Conic SVG */}
            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-inner dark:border-slate-700/80 dark:bg-slate-950">
                <svg
                  viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
                  className="mx-auto block h-auto w-full max-w-[440px] select-none"
                  role="img"
                  aria-label="Кривые второго порядка"
                >
                  <defs>
                    <clipPath id="conics-clip">
                      <rect x={PAD} y={PAD} width={SVG_SIZE - 2 * PAD} height={SVG_SIZE - 2 * PAD} />
                    </clipPath>
                  </defs>

                  {gridNums.map((n) => (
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

                  {labelTicks.map((n) => (
                    <g key={`c-${n}`} className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono">
                      <text x={toSvgX(n)} y={CY + 13} textAnchor="middle">
                        {n}
                      </text>
                      <text x={CX - 8} y={toSvgY(n) + 3.5} textAnchor="end">
                        {n}
                      </text>
                    </g>
                  ))}

                  <g clipPath="url(#conics-clip)">
                    {conic === 'circle' && (
                      <g>
                        <circle
                          cx={toSvgX(x0)}
                          cy={toSvgY(y0)}
                          r={radius * SCALE}
                          fill="rgba(99, 102, 241, 0.1)"
                          stroke="#6366f1"
                          strokeWidth={3}
                        />
                        <line
                          x1={toSvgX(x0)}
                          y1={toSvgY(y0)}
                          x2={toSvgX(x0 + radius)}
                          y2={toSvgY(y0)}
                          stroke="#06b6d4"
                          strokeWidth={2}
                          strokeDasharray="4 3"
                        />
                        <circle cx={toSvgX(x0)} cy={toSvgY(y0)} r={4.5} fill="#f43f5e" />
                        <text x={toSvgX(x0 + radius / 2)} y={toSvgY(y0) - 6} className="fill-cyan-600 dark:fill-cyan-400 text-xs font-bold">
                          R={fmt(radius)}
                        </text>
                      </g>
                    )}

                    {conic === 'ellipse' && (
                      <g>
                        <ellipse
                          cx={toSvgX(x0)}
                          cy={toSvgY(y0)}
                          rx={semiA * SCALE}
                          ry={semiB * SCALE}
                          fill="rgba(6, 182, 212, 0.1)"
                          stroke="#06b6d4"
                          strokeWidth={3}
                        />
                        {/* Semi-axes */}
                        <line
                          x1={toSvgX(x0)}
                          y1={toSvgY(y0)}
                          x2={toSvgX(x0 + semiA)}
                          y2={toSvgY(y0)}
                          stroke="#6366f1"
                          strokeWidth={2}
                          strokeDasharray="4 3"
                        />
                        <line
                          x1={toSvgX(x0)}
                          y1={toSvgY(y0)}
                          x2={toSvgX(x0)}
                          y2={toSvgY(y0 + semiB)}
                          stroke="#8b5cf6"
                          strokeWidth={2}
                          strokeDasharray="4 3"
                        />
                        <circle cx={toSvgX(x0)} cy={toSvgY(y0)} r={4} fill="#f43f5e" />
                        {typeof conicPaths.cFocus === 'number' && conicPaths.cFocus > 0.05 && (
                          <>
                            <circle
                              cx={toSvgX(semiA >= semiB ? x0 + conicPaths.cFocus : x0)}
                              cy={toSvgY(semiA >= semiB ? y0 : y0 + conicPaths.cFocus)}
                              r={4}
                              fill="#f59e0b"
                            />
                            <circle
                              cx={toSvgX(semiA >= semiB ? x0 - conicPaths.cFocus : x0)}
                              cy={toSvgY(semiA >= semiB ? y0 : y0 - conicPaths.cFocus)}
                              r={4}
                              fill="#f59e0b"
                            />
                          </>
                        )}
                      </g>
                    )}

                    {conic === 'hyperbola' && (
                      <g>
                        {/* Asymptotes y = +- (b/a) x */}
                        <line
                          x1={toSvgX(-RANGE)}
                          y1={toSvgY((semiB / semiA) * -RANGE)}
                          x2={toSvgX(RANGE)}
                          y2={toSvgY((semiB / semiA) * RANGE)}
                          stroke="#f59e0b"
                          strokeWidth={1.6}
                          strokeDasharray="6 4"
                        />
                        <line
                          x1={toSvgX(-RANGE)}
                          y1={toSvgY(-(semiB / semiA) * -RANGE)}
                          x2={toSvgX(RANGE)}
                          y2={toSvgY(-(semiB / semiA) * RANGE)}
                          stroke="#f59e0b"
                          strokeWidth={1.6}
                          strokeDasharray="6 4"
                        />
                        {/* Auxiliary rectangle */}
                        <rect
                          x={toSvgX(-semiA)}
                          y={toSvgY(semiB)}
                          width={2 * semiA * SCALE}
                          height={2 * semiB * SCALE}
                          fill="none"
                          stroke="#94a3b8"
                          strokeWidth={1.2}
                          strokeDasharray="3 3"
                        />
                        {conicPaths.rightPath && (
                          <path d={conicPaths.rightPath} fill="none" stroke="#8b5cf6" strokeWidth={3} />
                        )}
                        {conicPaths.leftPath && (
                          <path d={conicPaths.leftPath} fill="none" stroke="#8b5cf6" strokeWidth={3} />
                        )}
                        <circle cx={toSvgX(-semiA)} cy={toSvgY(0)} r={4} fill="#8b5cf6" />
                        <circle cx={toSvgX(semiA)} cy={toSvgY(0)} r={4} fill="#8b5cf6" />
                      </g>
                    )}

                    {conic === 'parabola' && (
                      <g>
                        {/* Directrix x = -p/2 */}
                        {typeof conicPaths.directrixX === 'number' && (
                          <line
                            x1={toSvgX(conicPaths.directrixX)}
                            y1={PAD}
                            x2={toSvgX(conicPaths.directrixX)}
                            y2={SVG_SIZE - PAD}
                            stroke="#f43f5e"
                            strokeWidth={1.8}
                            strokeDasharray="5 4"
                          />
                        )}
                        {conicPaths.parabPath && (
                          <path d={conicPaths.parabPath} fill="none" stroke="#10b981" strokeWidth={3} />
                        )}
                        {typeof conicPaths.focusX === 'number' && (
                          <>
                            <circle cx={toSvgX(conicPaths.focusX)} cy={toSvgY(0)} r={5} fill="#f59e0b" />
                            <text
                              x={toSvgX(conicPaths.focusX) + 6}
                              y={toSvgY(0) - 8}
                              className="fill-amber-600 dark:fill-amber-400 text-xs font-bold"
                            >
                              F({fmt(conicPaths.focusX)};0)
                            </text>
                          </>
                        )}
                      </g>
                    )}
                  </g>
                </svg>
              </div>
            </div>

            {/* Sliders & Info */}
            <div className="flex flex-col gap-3 lg:col-span-5">
              <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-700/80 dark:bg-slate-900/70">
                {conic === 'circle' && (
                  <>
                    <SliderControl label="x₀" value={x0} min={-3} max={3} onChange={setX0} />
                    <SliderControl label="y₀" value={y0} min={-3} max={3} onChange={setY0} />
                    <SliderControl label="R" value={radius} min={1} max={5.5} accent="accent-cyan-500" onChange={setRadius} />
                  </>
                )}
                {conic === 'ellipse' && (
                  <>
                    <SliderControl label="a" value={semiA} min={1} max={5.5} accent="accent-cyan-500" onChange={setSemiA} />
                    <SliderControl label="b" value={semiB} min={1} max={5.5} accent="accent-violet-500" onChange={setSemiB} />
                    <SliderControl label="x₀" value={x0} min={-2} max={2} onChange={setX0} />
                    <SliderControl label="y₀" value={y0} min={-2} max={2} onChange={setY0} />
                  </>
                )}
                {conic === 'hyperbola' && (
                  <>
                    <SliderControl label="a" value={semiA} min={1} max={4.5} accent="accent-violet-500" onChange={setSemiA} />
                    <SliderControl label="b" value={semiB} min={1} max={5} accent="accent-amber-500" onChange={setSemiB} />
                  </>
                )}
                {conic === 'parabola' && (
                  <SliderControl label="p" value={parabP} min={0.5} max={5} accent="accent-emerald-500" onChange={setParabP} />
                )}
              </div>

              <div className="space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 text-xs dark:border-indigo-800/60 dark:bg-indigo-950/30">
                <div className="font-semibold text-indigo-700 dark:text-indigo-300">
                  Каноническое уравнение:
                </div>
                <div className="rounded-lg bg-white px-3 py-2.5 text-sm dark:bg-slate-900">
                  {conic === 'circle' && (
                    <MathFormula
                      latex={`${x0 === 0 ? 'x^2' : `(x - (${fmt(x0)}))^2`} + ${y0 === 0 ? 'y^2' : `(y - (${fmt(y0)}))^2`} = ${fmt(radius * radius)}`}
                    />
                  )}
                  {conic === 'ellipse' && (
                    <MathFormula
                      latex={`\\frac{${x0 === 0 ? 'x^2' : `(x-(${fmt(x0)}))^2`}}{${fmt(semiA * semiA)}} + \\frac{${y0 === 0 ? 'y^2' : `(y-(${fmt(y0)}))^2`}}{${fmt(semiB * semiB)}} = 1`}
                    />
                  )}
                  {conic === 'hyperbola' && (
                    <MathFormula
                      latex={`\\frac{x^2}{${fmt(semiA * semiA)}} - \\frac{y^2}{${fmt(semiB * semiB)}} = 1`}
                    />
                  )}
                  {conic === 'parabola' && (
                    <MathFormula latex={`y^2 = ${fmt(2 * parabP)}x`} />
                  )}
                </div>

                <div className="space-y-1 pt-1 text-slate-700 dark:text-slate-300">
                  {conic === 'circle' && (
                    <p>Центр: <MathFormula latex={`O(${fmt(x0)}; ${fmt(y0)})`} />, радиус <MathFormula latex={`R = ${fmt(radius)}`} />.</p>
                  )}
                  {conic === 'ellipse' && (
                    <p>
                      Полуоси: <MathFormula latex={`a = ${fmt(semiA)},\\; b = ${fmt(semiB)}`} />. Фокусы (жёлтые точки) на расстоянии <MathFormula latex={`c = \\sqrt{|a^2-b^2|} \\approx ${fmt(conicPaths.cFocus ?? 0)}`} />.
                    </p>
                  )}
                  {conic === 'hyperbola' && (
                    <p>
                      Действительная полуось <MathFormula latex={`a = ${fmt(semiA)}`} />, мнимая <MathFormula latex={`b = ${fmt(semiB)}`} />. Асимптоты: <MathFormula latex={`y = \\pm \\frac{${fmt(semiB)}}{${fmt(semiA)}}x`} />.
                    </p>
                  )}
                  {conic === 'parabola' && (
                    <p>
                      Фокус <MathFormula latex={`F(${fmt(parabP / 2)};\\, 0)`} />, директриса <MathFormula latex={`x = ${fmt(-parabP / 2)}`} />.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
