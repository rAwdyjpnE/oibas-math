import React, { useMemo, useState } from 'react';
import { AreaChart, TrendingUp, Zap } from 'lucide-react';
import { MathFormula, MathText } from '../MathText';

type CalcTab = 'derivative' | 'discontinuity' | 'integral';

const W = 460;
const H = 310;
const PAD_L = 40;
const PAD_R = 20;
const PAD_T = 20;
const PAD_B = 34;
const PW = W - PAD_L - PAD_R;
const PH = H - PAD_T - PAD_B;

const makeMapper = (xMin: number, xMax: number, yMin: number, yMax: number) => ({
  sx: (x: number) => PAD_L + ((x - xMin) / (xMax - xMin)) * PW,
  sy: (y: number) => PAD_T + ((yMax - y) / (yMax - yMin)) * PH,
});

const fmt = (v: number): string => {
  const c = Math.abs(v) < 1e-9 ? 0 : v;
  return Number.isInteger(c) ? String(c) : c.toFixed(2).replace(/\.?0+$/, '');
};

export const CalculusGraphLab: React.FC = () => {
  const [tab, setTab] = useState<CalcTab>('derivative');

  // Tab 1: Derivative of f(x) = x^3 - 3x
  const [x0, setX0] = useState<number>(0.5);

  // Tab 2: Discontinuity f(x) = (x+3)/(x^2-9)
  const [probeX, setProbeX] = useState<number>(-2.5);

  // Tab 3: Integral of y = x^2 on [a, b]
  const [intA, setIntA] = useState<number>(1);
  const [intB, setIntB] = useState<number>(3);

  // --- TAB 1 CALCULATIONS ---
  const derivData = useMemo(() => {
    const map = makeMapper(-2.6, 2.6, -4.5, 4.5);
    const f = (x: number) => x * x * x - 3 * x;
    const fp = (x: number) => 3 * x * x - 3;

    const pts: string[] = [];
    const steps = 120;
    for (let i = 0; i <= steps; i++) {
      const x = -2.4 + (4.8 * i) / steps;
      const y = f(x);
      pts.push(`${i === 0 ? 'M' : 'L'} ${map.sx(x).toFixed(2)} ${map.sy(y).toFixed(2)}`);
    }

    const y0 = f(x0);
    const slope = fp(x0);
    const tangX1 = x0 - 1.4;
    const tangX2 = x0 + 1.4;
    const tangY1 = y0 + slope * (tangX1 - x0);
    const tangY2 = y0 + slope * (tangX2 - x0);

    const status: 'inc' | 'dec' | 'ext' =
      Math.abs(slope) <= 0.08 ? 'ext' : slope > 0 ? 'inc' : 'dec';

    return {
      map,
      curvePath: pts.join(' '),
      y0,
      slope,
      tangX1,
      tangY1,
      tangX2,
      tangY2,
      status,
    };
  }, [x0]);

  // --- TAB 2 CALCULATIONS ---
  const discData = useMemo(() => {
    const map = makeMapper(-6, 7, -4, 4);
    const f = (x: number) => 1 / (x - 3);

    const buildSeg = (xStart: number, xEnd: number, steps = 50): string => {
      const pts: string[] = [];
      for (let i = 0; i <= steps; i++) {
        const x = xStart + ((xEnd - xStart) * i) / steps;
        pts.push(`${i === 0 ? 'M' : 'L'} ${map.sx(x).toFixed(2)} ${map.sy(f(x)).toFixed(2)}`);
      }
      return pts.join(' ');
    };

    const segLeft1 = buildSeg(-6, -3.14, 35);
    const segLeft2 = buildSeg(-2.86, 2.75, 65);
    const segRight = buildSeg(3.25, 7, 50);

    const nearRemovable = Math.abs(probeX + 3) < 0.08;
    const nearAsymptote = Math.abs(probeX - 3) < 0.12;
    const probeY = nearRemovable || nearAsymptote ? null : f(probeX);

    return {
      map,
      segLeft1,
      segLeft2,
      segRight,
      removableY: -1 / 6,
      nearRemovable,
      nearAsymptote,
      probeY,
    };
  }, [probeX]);

  // --- TAB 3 CALCULATIONS ---
  const intData = useMemo(() => {
    const map = makeMapper(-0.5, 4.2, -1, 17);
    const a = Math.min(intA, intB);
    const b = Math.max(intA, intB);

    const curvePts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const x = -0.3 + (4.4 * i) / 80;
      curvePts.push(`${i === 0 ? 'M' : 'L'} ${map.sx(x).toFixed(2)} ${map.sy(x * x).toFixed(2)}`);
    }

    const areaPts: string[] = [`M ${map.sx(a).toFixed(2)} ${map.sy(0).toFixed(2)}`];
    const shadeSteps = 60;
    for (let i = 0; i <= shadeSteps; i++) {
      const x = a + ((b - a) * i) / shadeSteps;
      areaPts.push(`L ${map.sx(x).toFixed(2)} ${map.sy(x * x).toFixed(2)}`);
    }
    areaPts.push(`L ${map.sx(b).toFixed(2)} ${map.sy(0).toFixed(2)} Z`);

    const exactVal = (b * b * b - a * a * a) / 3;
    const numExact = b * b * b - a * a * a;

    return {
      map,
      a,
      b,
      curvePath: curvePts.join(' '),
      areaPath: areaPts.join(' '),
      exactVal,
      numExact,
    };
  }, [intA, intB]);

  return (
    <div className="space-y-4">
      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setTab('derivative')}
          className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'derivative'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <TrendingUp className="h-4 w-4" />
          Производная и касательная (Билет 22)
        </button>
        <button
          type="button"
          onClick={() => setTab('discontinuity')}
          className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'discontinuity'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <Zap className="h-4 w-4" />
          Точки разрыва (Билет 16)
        </button>
        <button
          type="button"
          onClick={() => setTab('integral')}
          className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'integral'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <AreaChart className="h-4 w-4" />
          Интеграл и площадь (Билет 25)
        </button>
      </div>

      {/* TAB 1: DERIVATIVE */}
      {tab === 'derivative' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-inner dark:border-slate-700/80 dark:bg-slate-950">
              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="mx-auto block h-auto w-full select-none"
                role="img"
                aria-label="График производной и касательной"
              >
                <defs>
                  <clipPath id="calc-deriv-clip">
                    <rect x={PAD_L} y={PAD_T} width={PW} height={PH} />
                  </clipPath>
                </defs>

                {/* Grid */}
                {[-2, -1, 0, 1, 2].map((nx) => (
                  <g key={`gx-${nx}`}>
                    <line
                      x1={derivData.map.sx(nx)}
                      y1={PAD_T}
                      x2={derivData.map.sx(nx)}
                      y2={H - PAD_B}
                      className={nx === 0 ? 'stroke-slate-400 dark:stroke-slate-500' : 'stroke-slate-200/80 dark:stroke-slate-800'}
                      strokeWidth={nx === 0 ? 1.5 : 1}
                    />
                    <text
                      x={derivData.map.sx(nx)}
                      y={H - PAD_B + 15}
                      textAnchor="middle"
                      className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono"
                    >
                      {nx}
                    </text>
                  </g>
                ))}
                {[-4, -2, 0, 2, 4].map((ny) => (
                  <g key={`gy-${ny}`}>
                    <line
                      x1={PAD_L}
                      y1={derivData.map.sy(ny)}
                      x2={W - PAD_R}
                      y2={derivData.map.sy(ny)}
                      className={ny === 0 ? 'stroke-slate-400 dark:stroke-slate-500' : 'stroke-slate-200/80 dark:stroke-slate-800'}
                      strokeWidth={ny === 0 ? 1.5 : 1}
                    />
                    <text
                      x={PAD_L - 8}
                      y={derivData.map.sy(ny) + 3.5}
                      textAnchor="end"
                      className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono"
                    >
                      {ny}
                    </text>
                  </g>
                ))}

                <g clipPath="url(#calc-deriv-clip)">
                  {/* Extrema guides at x=-1 and x=1 */}
                  <line
                    x1={derivData.map.sx(-1)}
                    y1={derivData.map.sy(0)}
                    x2={derivData.map.sx(-1)}
                    y2={derivData.map.sy(2)}
                    stroke="#f59e0b"
                    strokeWidth={1.3}
                    strokeDasharray="4 3"
                  />
                  <line
                    x1={derivData.map.sx(1)}
                    y1={derivData.map.sy(0)}
                    x2={derivData.map.sx(1)}
                    y2={derivData.map.sy(-2)}
                    stroke="#f59e0b"
                    strokeWidth={1.3}
                    strokeDasharray="4 3"
                  />

                  {/* Main curve f(x) = x^3 - 3x */}
                  <path d={derivData.curvePath} fill="none" stroke="#6366f1" strokeWidth={3} />

                  {/* Extrema dots & labels */}
                  <circle cx={derivData.map.sx(-1)} cy={derivData.map.sy(2)} r={4.5} fill="#f59e0b" />
                  <text
                    x={derivData.map.sx(-1)}
                    y={derivData.map.sy(2) - 10}
                    textAnchor="middle"
                    className="fill-amber-600 dark:fill-amber-400 text-[11px] font-bold"
                  >
                    max (-1; 2)
                  </text>
                  <circle cx={derivData.map.sx(1)} cy={derivData.map.sy(-2)} r={4.5} fill="#f59e0b" />
                  <text
                    x={derivData.map.sx(1)}
                    y={derivData.map.sy(-2) + 16}
                    textAnchor="middle"
                    className="fill-amber-600 dark:fill-amber-400 text-[11px] font-bold"
                  >
                    min (1; -2)
                  </text>

                  {/* Tangent line */}
                  <line
                    x1={derivData.map.sx(derivData.tangX1)}
                    y1={derivData.map.sy(derivData.tangY1)}
                    x2={derivData.map.sx(derivData.tangX2)}
                    y2={derivData.map.sy(derivData.tangY2)}
                    stroke={
                      derivData.status === 'inc'
                        ? '#10b981'
                        : derivData.status === 'dec'
                        ? '#f43f5e'
                        : '#f59e0b'
                    }
                    strokeWidth={2.5}
                  />

                  {/* Glowing point */}
                  <circle
                    cx={derivData.map.sx(x0)}
                    cy={derivData.map.sy(derivData.y0)}
                    r={10}
                    fill={
                      derivData.status === 'inc'
                        ? 'rgba(16,185,129,0.28)'
                        : derivData.status === 'dec'
                        ? 'rgba(244,63,94,0.28)'
                        : 'rgba(245,158,11,0.34)'
                    }
                  />
                  <circle
                    cx={derivData.map.sx(x0)}
                    cy={derivData.map.sy(derivData.y0)}
                    r={5.5}
                    fill={
                      derivData.status === 'inc'
                        ? '#10b981'
                        : derivData.status === 'dec'
                        ? '#f43f5e'
                        : '#f59e0b'
                    }
                    stroke="#fff"
                    strokeWidth={2}
                  />
                </g>
              </svg>
            </div>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-5">
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-700/80 dark:bg-slate-900/70">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Функция: <MathFormula latex="f(x) = x^3 - 3x" />
              </div>
              <label className="block space-y-1.5 text-xs">
                <div className="flex justify-between font-mono font-semibold text-slate-700 dark:text-slate-200">
                  <span>Точка касания x₀</span>
                  <span>{fmt(x0)}</span>
                </div>
                <input
                  type="range"
                  min={-2.2}
                  max={2.2}
                  step={0.05}
                  value={x0}
                  onChange={(e) => setX0(parseFloat(e.target.value))}
                  className="h-2 w-full cursor-pointer accent-indigo-500"
                />
              </label>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { val: -1, label: 'x = −1 (max)' },
                  { val: 0, label: 'x = 0 (убыв.)' },
                  { val: 1, label: 'x = 1 (min)' },
                ].map((q) => (
                  <button
                    key={q.val}
                    type="button"
                    onClick={() => setX0(q.val)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5 text-xs dark:border-slate-700 dark:bg-slate-900">
              <div className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-950/60">
                <MathFormula latex={`f(${fmt(x0)}) = ${fmt(derivData.y0)}`} />
                <br />
                <MathFormula latex={`f'(x) = 3x^2 - 3 \\implies f'(${fmt(x0)}) = ${fmt(derivData.slope)}`} />
              </div>

              <div
                className={`rounded-lg border px-3 py-2.5 font-semibold ${
                  derivData.status === 'inc'
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : derivData.status === 'dec'
                    ? 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300'
                    : 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                }`}
              >
                {derivData.status === 'inc' && (
                  <MathText text="Производная $f'(x_0) > 0$ — касательная лезет вверх, функция **возрастает**!" />
                )}
                {derivData.status === 'dec' && (
                  <MathText text="Производная $f'(x_0) < 0$ — касательная смотрит вниз, функция **убывает**!" />
                )}
                {derivData.status === 'ext' && (
                  <MathText text="Производная $f'(x_0) \\approx 0$ — касательная горизонтальна! Это **точка экстремума**!" />
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DISCONTINUITY */}
      {tab === 'discontinuity' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-inner dark:border-slate-700/80 dark:bg-slate-950">
              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="mx-auto block h-auto w-full select-none"
                role="img"
                aria-label="График точек разрыва"
              >
                <defs>
                  <clipPath id="calc-disc-clip">
                    <rect x={PAD_L} y={PAD_T} width={PW} height={PH} />
                  </clipPath>
                </defs>

                {[-5, -3, -1, 0, 1, 3, 5].map((nx) => (
                  <g key={`dx-${nx}`}>
                    <line
                      x1={discData.map.sx(nx)}
                      y1={PAD_T}
                      x2={discData.map.sx(nx)}
                      y2={H - PAD_B}
                      className={nx === 0 ? 'stroke-slate-400 dark:stroke-slate-500' : 'stroke-slate-200/80 dark:stroke-slate-800'}
                      strokeWidth={nx === 0 ? 1.5 : 1}
                    />
                    <text
                      x={discData.map.sx(nx)}
                      y={H - PAD_B + 15}
                      textAnchor="middle"
                      className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono"
                    >
                      {nx}
                    </text>
                  </g>
                ))}
                {[-3, -2, -1, 0, 1, 2, 3].map((ny) => (
                  <g key={`dy-${ny}`}>
                    <line
                      x1={PAD_L}
                      y1={discData.map.sy(ny)}
                      x2={W - PAD_R}
                      y2={discData.map.sy(ny)}
                      className={ny === 0 ? 'stroke-slate-400 dark:stroke-slate-500' : 'stroke-slate-200/80 dark:stroke-slate-800'}
                      strokeWidth={ny === 0 ? 1.5 : 1}
                    />
                    <text
                      x={PAD_L - 8}
                      y={discData.map.sy(ny) + 3.5}
                      textAnchor="end"
                      className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono"
                    >
                      {ny}
                    </text>
                  </g>
                ))}

                <g clipPath="url(#calc-disc-clip)">
                  {/* Vertical asymptote at x = 3 */}
                  <line
                    x1={discData.map.sx(3)}
                    y1={PAD_T}
                    x2={discData.map.sx(3)}
                    y2={H - PAD_B}
                    stroke="#f43f5e"
                    strokeWidth={2}
                    strokeDasharray="6 4"
                  />
                  <text
                    x={discData.map.sx(3) + 6}
                    y={PAD_T + 16}
                    className="fill-rose-600 dark:fill-rose-400 text-[11px] font-bold"
                  >
                    x = 3 (разрыв 2-го рода)
                  </text>

                  {/* Curve segments */}
                  <path d={discData.segLeft1} fill="none" stroke="#06b6d4" strokeWidth={3} />
                  <path d={discData.segLeft2} fill="none" stroke="#06b6d4" strokeWidth={3} />
                  <path d={discData.segRight} fill="none" stroke="#06b6d4" strokeWidth={3} />

                  {/* Removable discontinuity hollow circle at (-3, -1/6) */}
                  <line
                    x1={discData.map.sx(-3)}
                    y1={discData.map.sy(0)}
                    x2={discData.map.sx(-3)}
                    y2={discData.map.sy(discData.removableY)}
                    stroke="#f59e0b"
                    strokeWidth={1.2}
                    strokeDasharray="3 3"
                  />
                  <circle
                    cx={discData.map.sx(-3)}
                    cy={discData.map.sy(discData.removableY)}
                    r={5.5}
                    className="fill-white dark:fill-slate-950"
                    stroke="#f59e0b"
                    strokeWidth={2.8}
                  />
                  <text
                    x={discData.map.sx(-3) - 6}
                    y={discData.map.sy(discData.removableY) + 20}
                    textAnchor="middle"
                    className="fill-amber-600 dark:fill-amber-400 text-[11px] font-bold"
                  >
                    (-3; -1/6) дырка
                  </text>

                  {/* Probe point */}
                  {discData.probeY !== null && Math.abs(discData.probeY) <= 4.2 && (
                    <circle
                      cx={discData.map.sx(probeX)}
                      cy={discData.map.sy(discData.probeY)}
                      r={5}
                      fill="#6366f1"
                      stroke="#fff"
                      strokeWidth={1.8}
                    />
                  )}
                </g>
              </svg>
            </div>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-5">
            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs dark:border-slate-700/80 dark:bg-slate-900/70">
              <div className="font-semibold text-slate-700 dark:text-slate-200">
                Функция Билета №16:
              </div>
              <div className="rounded-lg bg-white px-3 py-2 dark:bg-slate-950/70">
                <MathFormula latex="f(x) = \\frac{x + 3}{x^2 - 9} = \\frac{x+3}{(x-3)(x+3)} = \\frac{1}{x - 3}, \\; x \\neq \\pm 3" />
              </div>

              <label className="block space-y-1.5 pt-1">
                <div className="flex justify-between font-mono font-semibold text-slate-700 dark:text-slate-200">
                  <span>Зонд x</span>
                  <span>{fmt(probeX)}</span>
                </div>
                <input
                  type="range"
                  min={-5.5}
                  max={6.5}
                  step={0.1}
                  value={probeX}
                  onChange={(e) => setProbeX(parseFloat(e.target.value))}
                  className="h-2 w-full cursor-pointer accent-cyan-500"
                />
              </label>

              <div className="rounded-lg bg-white px-3 py-2 font-mono text-xs dark:bg-slate-950/70">
                {discData.nearRemovable ? (
                  <span className="font-semibold text-amber-600 dark:text-amber-400">
                    x = -3: точка выколота! Предел = -1/6 ≈ -0.17
                  </span>
                ) : discData.nearAsymptote ? (
                  <span className="font-semibold text-rose-600 dark:text-rose-400">
                    x = 3: деление на 0 без сокращения → ±∞!
                  </span>
                ) : (
                  <span>
                    f({fmt(probeX)}) = {fmt(discData.probeY ?? 0)}
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5 text-xs dark:border-slate-700 dark:bg-slate-900">
              <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-2.5 dark:border-amber-800/50 dark:bg-amber-950/30">
                <span className="font-bold text-amber-700 dark:text-amber-300">
                  x = −3 — устранимый разрыв (1-го рода):
                </span>{' '}
                скобка <MathFormula latex="(x+3)" /> сокращается, предел слева и справа равен{' '}
                <MathFormula latex="-\\frac{1}{6}" /> (конечное число), но сама точка выколота.
              </div>
              <div className="rounded-lg border border-rose-200 bg-rose-50/70 p-2.5 dark:border-rose-800/50 dark:bg-rose-950/30">
                <span className="font-bold text-rose-700 dark:text-rose-300">
                  x = 3 — разрыв 2-го рода (бесконечный):
                </span>{' '}
                односторонние пределы улетают в <MathFormula latex="\\mp\\infty" />, вертикальная асимптота!
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: INTEGRAL */}
      {tab === 'integral' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-inner dark:border-slate-700/80 dark:bg-slate-950">
              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="mx-auto block h-auto w-full select-none"
                role="img"
                aria-label="График определённого интеграла и площади"
              >
                <defs>
                  <clipPath id="calc-int-clip">
                    <rect x={PAD_L} y={PAD_T} width={PW} height={PH} />
                  </clipPath>
                </defs>

                {[0, 1, 2, 3, 4].map((nx) => (
                  <g key={`ix-${nx}`}>
                    <line
                      x1={intData.map.sx(nx)}
                      y1={PAD_T}
                      x2={intData.map.sx(nx)}
                      y2={H - PAD_B}
                      className={nx === 0 ? 'stroke-slate-400 dark:stroke-slate-500' : 'stroke-slate-200/80 dark:stroke-slate-800'}
                      strokeWidth={nx === 0 ? 1.5 : 1}
                    />
                    <text
                      x={intData.map.sx(nx)}
                      y={H - PAD_B + 15}
                      textAnchor="middle"
                      className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono"
                    >
                      {nx}
                    </text>
                  </g>
                ))}
                {[0, 4, 8, 12, 16].map((ny) => (
                  <g key={`iy-${ny}`}>
                    <line
                      x1={PAD_L}
                      y1={intData.map.sy(ny)}
                      x2={W - PAD_R}
                      y2={intData.map.sy(ny)}
                      className={ny === 0 ? 'stroke-slate-400 dark:stroke-slate-500' : 'stroke-slate-200/80 dark:stroke-slate-800'}
                      strokeWidth={ny === 0 ? 1.5 : 1}
                    />
                    <text
                      x={PAD_L - 8}
                      y={intData.map.sy(ny) + 3.5}
                      textAnchor="end"
                      className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono"
                    >
                      {ny}
                    </text>
                  </g>
                ))}

                <g clipPath="url(#calc-int-clip)">
                  {/* Shaded curvilinear trapezoid */}
                  <path
                    d={intData.areaPath}
                    fill="rgba(16, 185, 129, 0.28)"
                    stroke="#10b981"
                    strokeWidth={1.5}
                  />

                  {/* Vertical boundary lines x=a and x=b */}
                  <line
                    x1={intData.map.sx(intData.a)}
                    y1={intData.map.sy(0)}
                    x2={intData.map.sx(intData.a)}
                    y2={intData.map.sy(intData.a * intData.a)}
                    stroke="#059669"
                    strokeWidth={2}
                    strokeDasharray="4 3"
                  />
                  <line
                    x1={intData.map.sx(intData.b)}
                    y1={intData.map.sy(0)}
                    x2={intData.map.sx(intData.b)}
                    y2={intData.map.sy(intData.b * intData.b)}
                    stroke="#059669"
                    strokeWidth={2}
                    strokeDasharray="4 3"
                  />

                  {/* Curve y = x^2 */}
                  <path d={intData.curvePath} fill="none" stroke="#6366f1" strokeWidth={3} />

                  {/* Labels for a and b */}
                  <text
                    x={intData.map.sx(intData.a)}
                    y={intData.map.sy(0) - 6}
                    textAnchor="middle"
                    className="fill-emerald-700 dark:fill-emerald-400 text-xs font-bold"
                  >
                    a={fmt(intData.a)}
                  </text>
                  <text
                    x={intData.map.sx(intData.b)}
                    y={intData.map.sy(0) - 6}
                    textAnchor="middle"
                    className="fill-emerald-700 dark:fill-emerald-400 text-xs font-bold"
                  >
                    b={fmt(intData.b)}
                  </text>
                </g>
              </svg>
            </div>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-5">
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs dark:border-slate-700/80 dark:bg-slate-900/70">
              <div className="font-semibold text-slate-700 dark:text-slate-200">
                Границы интегрирования для <MathFormula latex="y = x^2" />:
              </div>
              <label className="block space-y-1">
                <div className="flex justify-between font-mono font-semibold">
                  <span>Нижний предел a</span>
                  <span>{fmt(intA)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={3.5}
                  step={0.5}
                  value={intA}
                  onChange={(e) => setIntA(parseFloat(e.target.value))}
                  className="h-2 w-full cursor-pointer accent-emerald-500"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between font-mono font-semibold">
                  <span>Верхний предел b</span>
                  <span>{fmt(intB)}</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={4}
                  step={0.5}
                  value={intB}
                  onChange={(e) => setIntB(parseFloat(e.target.value))}
                  className="h-2 w-full cursor-pointer accent-emerald-500"
                />
              </label>

              <button
                type="button"
                onClick={() => {
                  setIntA(1);
                  setIntB(3);
                }}
                className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
              >
                Пресет Билета №25: a = 1, b = 3
              </button>
            </div>

            <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs dark:border-emerald-800/60 dark:bg-emerald-950/30">
              <div className="font-semibold text-emerald-800 dark:text-emerald-300">
                Площадь криволинейной трапеции (Ньютон–Лейбниц):
              </div>
              <div className="overflow-x-auto rounded-lg bg-white px-3 py-2.5 text-sm dark:bg-slate-900">
                <MathFormula
                  latex={`S = \\int_{${fmt(intData.a)}}^{${fmt(intData.b)}} x^2\\,dx = \\left.\\frac{x^3}{3}\\right|_{${fmt(intData.a)}}^{${fmt(intData.b)}} = \\frac{${fmt(intData.b)}^3 - ${fmt(intData.a)}^3}{3} = \\frac{${fmt(intData.numExact)}}{3} \\approx ${fmt(intData.exactVal)}`}
                />
              </div>
              <p className="text-slate-700 dark:text-slate-300">
                На пальцах: интеграл — это «точная сумма бесконечного числа тонких вертикальных столбиков» под параболой от {fmt(intData.a)} до {fmt(intData.b)}.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
