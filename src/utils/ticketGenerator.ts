import type { TicketQuestion2Field } from '../types/course';

export interface GeneratedTicketTask {
  id: string;
  ticketNumber: number;
  moduleId: string;
  topicTag: string;
  title: string;
  prompt: string;
  fields: TicketQuestion2Field[];
  hints: string[];
  solutionSteps: string[];
  finalAnswer: string;
  tip: string;
}

// ---------- Helpers ----------
function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function fmtFracLatex(num: number, den: number): string {
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const g = gcd(num, den);
  const n = num / g;
  const d = den / g;
  if (d === 1) return `${n}`;
  if (n < 0) return `-\\frac{${-n}}{${d}}`;
  return `\\frac{${n}}{${d}}`;
}

function fmtFracAccepted(num: number, den: number): string[] {
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const g = gcd(num, den);
  const n = num / g;
  const d = den / g;
  const res = new Set<string>();
  if (d === 1) {
    res.add(`${n}`);
  } else {
    res.add(`${n}/${d}`);
    const dec = n / d;
    if (Number.isFinite(dec)) {
      res.add(dec.toFixed(2).replace(/\.?0+$/, ''));
      res.add(dec.toFixed(2).replace('.', ','));
    }
  }
  return Array.from(res);
}

/** Formats signed coefficient term in a polynomial or linear equation */
function term(coef: number, variable: string, isFirst = false): string {
  if (coef === 0) return '';
  const abs = Math.abs(coef);
  const sign = coef < 0 ? (isFirst ? '-' : ' - ') : isFirst ? '' : ' + ';
  if (!variable) return `${sign}${abs}`;
  return `${sign}${abs === 1 ? '' : abs}${variable}`;
}

function fmtLinearEq2(a: number, b: number, rhs: number): string {
  const p1 = term(a, 'x', true);
  const p2 = term(b, 'y', !p1);
  return `${p1}${p2} = ${rhs}`;
}

function fmtLinearEq3(a: number, b: number, c: number, rhs: number): string {
  const p1 = term(a, 'x', true);
  const p2 = term(b, 'y', !p1);
  const p3 = term(c, 'z', !p1 && !p2);
  return `${p1}${p2}${p3} = ${rhs}`;
}

function fmtLineGeneral(A: number, B: number, C: number): string {
  const p1 = term(A, 'x', true);
  const p2 = term(B, 'y', !p1);
  const p3 = term(C, '', !p1 && !p2);
  return `${p1}${p2}${p3} = 0`;
}

function fmtSlopeIntercept(k: number, b: number): string {
  const kx = term(k, 'x', true);
  const bPart = b === 0 ? '' : term(b, '', !kx);
  return `y = ${kx || '0'}${bPart}`;
}

function fmtMat2(m: [[number, number], [number, number]]): string {
  return `\\begin{pmatrix} ${m[0][0]} & ${m[0][1]} \\\\ ${m[1][0]} & ${m[1][1]} \\end{pmatrix}`;
}

function fmtMat3(m: number[][]): string {
  return `\\begin{pmatrix} ${m[0][0]} & ${m[0][1]} & ${m[0][2]} \\\\ ${m[1][0]} & ${m[1][1]} & ${m[1][2]} \\\\ ${m[2][0]} & ${m[2][1]} & ${m[2][2]} \\end{pmatrix}`;
}

function fmtSet(arr: number[]): string {
  return `\\{${arr.join(', ')}\\}`;
}

function acceptedSetStrings(arr: number[]): string[] {
  const sorted = [...arr].sort((a, b) => a - b);
  if (sorted.length === 0) return ['∅', 'пустое', 'empty', '{}'];
  const csv = sorted.join(',');
  return [`{${csv}}`, csv, sorted.join(';'), `{${sorted.join(';')}}`];
}

function fmtParenShift(v: string, shift: number): string {
  if (shift === 0) return `${v}^2`;
  return shift > 0 ? `(${v} - ${shift})^2` : `(${v} + ${-shift})^2`;
}

// ---------- Per-Ticket Mental-Math Generators (1..25) ----------

function genTicket1(): GeneratedTicketTask {
  let A: [[number, number], [number, number]] = [[1, 2], [2, 1]];
  let B: [[number, number], [number, number]] = [[2, 1], [0, 3]];
  let AB: [[number, number], [number, number]] = [[0, 0], [0, 0]];
  let BA: [[number, number], [number, number]] = [[0, 0], [0, 0]];
  for (let tries = 0; tries < 40; tries++) {
    A = [[randInt(1, 3), randInt(-2, 3)], [randInt(-2, 3), randInt(1, 3)]];
    B = [[randInt(-2, 3), randInt(1, 3)], [randInt(1, 3), randInt(-2, 2)]];
    AB = [
      [A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
      [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]],
    ];
    BA = [
      [B[0][0] * A[0][0] + B[0][1] * A[1][0], B[0][0] * A[0][1] + B[0][1] * A[1][1]],
      [B[1][0] * A[0][0] + B[1][1] * A[1][0], B[1][0] * A[0][1] + B[1][1] * A[1][1]],
    ];
    if (AB[0][0] !== BA[0][0] || AB[0][1] !== BA[0][1]) break;
  }
  return {
    id: `gen-1-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 1,
    moduleId: 'mod1',
    topicTag: 'Матрицы и умножение',
    title: 'Умножение матриц A·B и B·A (аналог Билета №1)',
    prompt: `Даны матрицы $A = ${fmtMat2(A)}$ и $B = ${fmtMat2(B)}$. Найдите произведения $A \\cdot B$ и $B \\cdot A$. Введите элементы верхней строки матрицы $AB$ и элемент $(BA)_{11}$ для проверки.`,
    fields: [
      { label: 'Элемент (AB)₁₁', placeholder: 'число', acceptedAnswers: [`${AB[0][0]}`] },
      { label: 'Элемент (AB)₁₂', placeholder: 'число', acceptedAnswers: [`${AB[0][1]}`] },
      { label: 'Элемент (BA)₁₁', placeholder: 'число', acceptedAnswers: [`${BA[0][0]}`] },
    ],
    hints: [
      'Умножаем «строку первой матрицы на столбец второй»: элемент $(AB)_{ij}$ — это скалярное произведение $i$-й строки $A$ и $j$-го столбца $B$.',
      `Для $(AB)_{11}$: $${A[0][0]} \\cdot (${B[0][0]}) + (${A[0][1]}) \\cdot (${B[1][0]})$.`,
    ],
    solutionSteps: [
      `Вычисляем $A \\cdot B$: $c_{11} = ${A[0][0]}\\cdot(${B[0][0]}) + (${A[0][1]})\\cdot(${B[1][0]}) = ${AB[0][0]}$, $c_{12} = ${A[0][0]}\\cdot(${B[0][1]}) + (${A[0][1]})\\cdot(${B[1][1]}) = ${AB[0][1]}$.`,
      `Вторая строка $A \\cdot B$: $c_{21} = ${A[1][0]}\\cdot(${B[0][0]}) + (${A[1][1]})\\cdot(${B[1][0]}) = ${AB[1][0]}$, $c_{22} = ${A[1][0]}\\cdot(${B[0][1]}) + (${A[1][1]})\\cdot(${B[1][1]}) = ${AB[1][1]}$.`,
      `Вычисляем $B \\cdot A$: $d_{11} = ${B[0][0]}\\cdot(${A[0][0]}) + (${B[0][1]})\\cdot(${A[1][0]}) = ${BA[0][0]}$, $d_{12} = ${BA[0][1]}$, $d_{21} = ${BA[1][0]}$, $d_{22} = ${BA[1][1]}$.`,
      `Сравнение: $AB = ${fmtMat2(AB)} \\neq ${fmtMat2(BA)} = BA$ — умножение матриц некоммутативно.`,
    ],
    finalAnswer: `$AB = ${fmtMat2(AB)}$, $BA = ${fmtMat2(BA)}$, $AB \\neq BA$`,
    tip: 'Всегда умножай «строку слева на столбец справа» и проверяй знаки при отрицательных числах.',
  };
}

function genTicket2(): GeneratedTicketTask {
  const k = pick([2, 3]);
  const A: [[number, number], [number, number]] = [
    [randInt(1, 3), randInt(-2, 2)],
    [randInt(-1, 3), randInt(1, 3)],
  ];
  const B: [[number, number], [number, number]] = [
    [randInt(-2, 3), randInt(-2, 3)],
    [randInt(-2, 2), randInt(-2, 3)],
  ];
  const C: [[number, number], [number, number]] = [
    [k * A[0][0] - B[0][0], k * A[0][1] - B[0][1]],
    [k * A[1][0] - B[1][0], k * A[1][1] - B[1][1]],
  ];
  const detC = C[0][0] * C[1][1] - C[0][1] * C[1][0];
  return {
    id: `gen-2-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 2,
    moduleId: 'mod1',
    topicTag: 'Операции над матрицами',
    title: 'Линейная комбинация матриц и определитель (аналог Билета №2)',
    prompt: `Даны матрицы $A = ${fmtMat2(A)}$ и $B = ${fmtMat2(B)}$. Вычислите матрицу $C = ${k}A - B$ и найдите её определитель $\\det(C)$.`,
    fields: [
      { label: 'Элемент c₁₁', placeholder: 'число', acceptedAnswers: [`${C[0][0]}`] },
      { label: 'Элемент c₂₂', placeholder: 'число', acceptedAnswers: [`${C[1][1]}`] },
      { label: 'Определитель det(C)', placeholder: 'число', acceptedAnswers: [`${detC}`] },
    ],
    hints: [
      `Сначала умножьте КАЖДЫЙ элемент матрицы $A$ на $${k}$, затем поэлементно вычтите матрицу $B$.`,
      'Определитель $2\\times 2$ считается «крест-накрест»: $\\det(C) = c_{11}c_{22} - c_{12}c_{21}$.',
    ],
    solutionSteps: [
      `Умножаем $A$ на ${k}: $${k}A = ${fmtMat2([[k * A[0][0], k * A[0][1]], [k * A[1][0], k * A[1][1]]])}$.`,
      `Вычитаем $B$: $C = ${k}A - B = ${fmtMat2(C)}$.`,
      `Считаем определитель: $\\det(C) = (${C[0][0]})\\cdot(${C[1][1]}) - (${C[0][1]})\\cdot(${C[1][0]}) = ${C[0][0] * C[1][1]} - (${C[0][1] * C[1][0]}) = ${detC}$.`,
    ],
    finalAnswer: `$C = ${fmtMat2(C)}$, $\\det(C) = ${detC}$`,
    tip: 'Минус на минус даёт плюс! Особенно аккуратно считай вычитание побочной диагонали.',
  };
}

function genTicket3(): GeneratedTicketTask {
  // Small numbers with at least one 0 so mental Sarrus/triangle rule is easy
  const m = [
    [randInt(1, 3), randInt(-2, 3), randInt(1, 3)],
    [randInt(1, 3), 0, randInt(-2, 3)],
    [randInt(-1, 3), randInt(1, 3), randInt(1, 3)],
  ];
  const det =
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);

  const pos1 = m[0][0] * m[1][1] * m[2][2];
  const pos2 = m[0][1] * m[1][2] * m[2][0];
  const pos3 = m[0][2] * m[1][0] * m[2][1];
  const neg1 = m[0][2] * m[1][1] * m[2][0];
  const neg2 = m[0][0] * m[1][2] * m[2][1];
  const neg3 = m[0][1] * m[1][0] * m[2][2];

  return {
    id: `gen-3-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 3,
    moduleId: 'mod1',
    topicTag: 'Определитель 3×3',
    title: 'Определитель третьего порядка (аналог Билета №3)',
    prompt: `Вычислите определитель матрицы третьего порядка (правилом треугольников или разложением): $$A = ${fmtMat3(m)}$$`,
    fields: [{ label: 'det(A)', placeholder: 'целое число', acceptedAnswers: [`${det}`] }],
    hints: [
      'По правилу треугольников: 3 произведения с плюсом (главная диагональ + 2 треугольника) минус 3 произведения с минусом (побочная диагональ + 2 треугольника).',
      `Заметьте, что $a_{22} = 0$ — сразу 2 произведения из 6 обнуляются!`,
    ],
    solutionSteps: [
      `Слагаемые со знаком «+»: $${pos1} + (${pos2}) + (${pos3}) = ${pos1 + pos2 + pos3}$.`,
      `Слагаемые со знаком «−»: $${neg1} + (${neg2}) + (${neg3}) = ${neg1 + neg2 + neg3}$.`,
      `Итог: $\\det(A) = (${pos1 + pos2 + pos3}) - (${neg1 + neg2 + neg3}) = ${det}$.`,
    ],
    finalAnswer: `$\\det(A) = ${det}$`,
    tip: 'Если в матрице есть ноль, всегда проверь: сразу два треугольника (или одно слагаемое при разложении) обнуляются!',
  };
}

function genTicket4(): GeneratedTicketTask {
  // Row 2 has small numbers (one of them is 0 or 1 for quick mental expansion)
  const m = [
    [randInt(1, 3), randInt(-1, 3), randInt(1, 4)],
    [1, randInt(1, 3), pick([0, 2, -1])],
    [randInt(1, 3), randInt(-1, 2), randInt(1, 4)],
  ];
  const M21 = m[0][1] * m[2][2] - m[0][2] * m[2][1];
  const M22 = m[0][0] * m[2][2] - m[0][2] * m[2][0];
  const M23 = m[0][0] * m[2][1] - m[0][1] * m[2][0];
  const A21 = -M21;
  const A22 = M22;
  const A23 = -M23;
  const det = m[1][0] * A21 + m[1][1] * A22 + m[1][2] * A23;

  return {
    id: `gen-4-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 4,
    moduleId: 'mod1',
    topicTag: 'Миноры и разложение Лапласа',
    title: 'Разложение определителя по 2-й строке (аналог Билета №4)',
    prompt: `Вычислите определитель матрицы $$A = ${fmtMat3(m)}$$, разложив его по **второй строке**.`,
    fields: [
      { label: 'Алг. дополнение A₂₂', placeholder: 'число', acceptedAnswers: [`${A22}`] },
      { label: 'Определитель det(A)', placeholder: 'целое число', acceptedAnswers: [`${det}`] },
    ],
    hints: [
      'Формула разложения по 2-й строке: $\\det(A) = a_{21}A_{21} + a_{22}A_{22} + a_{23}A_{23}$.',
      'Не забудьте шахматную доску знаков для 2-й строки: $(- , + , -)$, то есть $A_{21}=-M_{21}$, $A_{22}=+M_{22}$, $A_{23}=-M_{23}$.',
    ],
    solutionSteps: [
      `Элементы 2-й строки: $a_{21}=${m[1][0]}$, $a_{22}=${m[1][1]}$, $a_{23}=${m[1][2]}$.`,
      `Вычисляем алгебраические дополнения: $A_{21} = -(${m[0][1]}\\cdot${m[2][2]} - ${m[0][2]}\\cdot(${m[2][1]})) = ${A21}$; $A_{22} = +(${m[0][0]}\\cdot${m[2][2]} - ${m[0][2]}\\cdot${m[2][0]}) = ${A22}$; $A_{23} = -(${m[0][0]}\\cdot(${m[2][1]}) - ${m[0][1]}\\cdot${m[2][0]}) = ${A23}$.`,
      `Подставляем: $\\det(A) = (${m[1][0]})\\cdot(${A21}) + (${m[1][1]})\\cdot(${A22}) + (${m[1][2]})\\cdot(${A23}) = ${det}$.`,
    ],
    finalAnswer: `$A_{21}=${A21},\\; A_{22}=${A22},\\; A_{23}=${A23};\\quad \\det(A) = ${det}$`,
    tip: 'Во 2-й строке знаки дополнений всегда идут «−, +, −». Самая частая ошибка — забыть минус перед M₂₁ и M₂₃.',
  };
}

function genTicket5(): GeneratedTicketTask {
  // Backwards from clean integer solution (x, y) and nice non-zero determinant
  const x = randInt(-3, 4);
  const y = randInt(-3, 4);
  let a1 = 2, b1 = 1, a2 = 1, b2 = -2, D = -5;
  for (let i = 0; i < 40; i++) {
    a1 = randInt(1, 4);
    b1 = pick([-3, -2, -1, 1, 2, 3]);
    a2 = randInt(1, 3);
    b2 = pick([-4, -3, -2, -1, 1, 2, 3]);
    D = a1 * b2 - b1 * a2;
    if (Math.abs(D) >= 2 && Math.abs(D) <= 10) break;
  }
  const c1 = a1 * x + b1 * y;
  const c2 = a2 * x + b2 * y;
  const Dx = c1 * b2 - b1 * c2;
  const Dy = a1 * c2 - c1 * a2;

  return {
    id: `gen-5-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 5,
    moduleId: 'mod2',
    topicTag: 'Правило Крамера',
    title: 'Решение СЛАУ 2×2 по правилу Крамера (аналог Билета №5)',
    prompt: `Решите систему линейных уравнений по правилу Крамера: $$\\begin{cases} ${fmtLinearEq2(a1, b1, c1)} \\\\ ${fmtLinearEq2(a2, b2, c2)} \\end{cases}$$`,
    fields: [
      { label: 'Главный определитель Δ', placeholder: 'число', acceptedAnswers: [`${D}`] },
      { label: 'x', placeholder: 'целое число', acceptedAnswers: [`${x}`] },
      { label: 'y', placeholder: 'целое число', acceptedAnswers: [`${y}`] },
    ],
    hints: [
      'Составьте главный определитель $\\Delta$ из коэффициентов при $x$ и $y$.',
      'Для $\\Delta_x$ замените 1-й столбец на столбец свободных членов; для $\\Delta_y$ — 2-й столбец. Затем $x = \\Delta_x/\\Delta$, $y = \\Delta_y/\\Delta$.',
    ],
    solutionSteps: [
      `Главный определитель: $\\Delta = ${a1}\\cdot(${b2}) - (${b1})\\cdot${a2} = ${D} \\neq 0$ (единственное решение).`,
      `$\\Delta_x = (${c1})\\cdot(${b2}) - (${b1})\\cdot(${c2}) = ${Dx} \\Rightarrow x = \\frac{${Dx}}{${D}} = ${x}$.`,
      `$\\Delta_y = ${a1}\\cdot(${c2}) - (${c1})\\cdot${a2} = ${Dy} \\Rightarrow y = \\frac{${Dy}}{${D}} = ${y}$.`,
    ],
    finalAnswer: `$\\Delta = ${D}$, $x = ${x}$, $y = ${y}$`,
    tip: 'После нахождения x и y всегда подставь их в оба исходных уравнения — проверка займёт 5 секунд!',
  };
}

function genTicket6(): GeneratedTicketTask {
  // Backwards from clean integer solution (x, y, z) so Gauss is 100% mental-math friendly!
  const x = randInt(-2, 4);
  const y = randInt(-2, 4);
  const z = randInt(-2, 4);
  // Start with unit-upper-triangular system, then add clean multiples of row1 to row2 & row3
  const u12 = pick([-1, 1, 2]);
  const u13 = pick([-1, 1]);
  const u23 = pick([-2, -1, 1, 2]);
  const k21 = pick([1, 2]);
  const k31 = pick([1, -1, 2]);
  const k32 = pick([1, -1]);

  // Row 1: 1*x + u12*y + u13*z = r1
  const r1 = x + u12 * y + u13 * z;
  // Upper row 2: 0*x + 1*y + u23*z = r2_u
  const r2u = y + u23 * z;
  // Upper row 3: 0*x + 0*y + 1*z = z

  // Actual equations:
  const a1 = 1, b1 = u12, c1 = u13, d1 = r1;
  const a2 = k21, b2 = k21 * u12 + 1, c2 = k21 * u13 + u23, d2 = k21 * r1 + r2u;
  const a3 = k31, b3 = k31 * u12 + k32, c3 = k31 * u13 + k32 * u23 + 1, d3 = k31 * r1 + k32 * r2u + z;

  return {
    id: `gen-6-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 6,
    moduleId: 'mod2',
    topicTag: 'Метод Гаусса',
    title: 'Решение СЛАУ 3×3 методом Гаусса (аналог Билета №6)',
    prompt: `Решите систему методом Гаусса (все ответы — целые числа!): $$\\begin{cases} ${fmtLinearEq3(a1, b1, c1, d1)} \\\\ ${fmtLinearEq3(a2, b2, c2, d2)} \\\\ ${fmtLinearEq3(a3, b3, c3, d3)} \\end{cases}$$`,
    fields: [
      { label: 'x', placeholder: 'целое число', acceptedAnswers: [`${x}`] },
      { label: 'y', placeholder: 'целое число', acceptedAnswers: [`${y}`] },
      { label: 'z', placeholder: 'целое число', acceptedAnswers: [`${z}`] },
    ],
    hints: [
      'В первом уравнении коэффициент при $x$ уже равен $1$ — используйте его, чтобы обнулить $x$ во 2-м и 3-м уравнениях!',
      `Вычтите $${k21}$ первых строк из второй и $${k31}$ первых строк из третьей.`,
    ],
    solutionSteps: [
      `Прямой ход: обнуляем $x$ в строках 2 и 3 ($R_2 \\leftarrow R_2 - (${k21})R_1$, $R_3 \\leftarrow R_3 - (${k31})R_1$).`,
      `Получаем во 2-й строке: $${fmtLinearEq2(0, 1, r2u).replace('0x', '')}$ (с учётом $z$: $y ${term(u23, 'z')} = ${r2u}$).`,
      `Обнуляем $y$ в 3-й строке ($R_3 \\leftarrow R_3 - (${k32})R_2$) и сразу получаем $z = ${z}$.`,
      `Обратный ход: $y = ${r2u} - (${u23})\\cdot(${z}) = ${y}$, затем $x = ${d1} - (${b1})\\cdot(${y}) - (${c1})\\cdot(${z}) = ${x}$.`,
    ],
    finalAnswer: `$x = ${x},\\; y = ${y},\\; z = ${z}$`,
    tip: 'Всегда ставь на первое место строку с коэффициентом 1 или −1 при x — тогда дроби не появятся вообще!',
  };
}

function genTicket7(): GeneratedTicketTask {
  // Pythagorean triple scaled by 3 so BOTH length AND 1:2 division are EXACT INTEGERS!
  const triple = pick([
    [3, 4, 5],
    [4, 3, 5],
    [3, -4, 5],
    [-3, 4, 5],
    [4, -3, 5],
  ]);
  const scale = pick([1, 3]); // if scale=3, dx and dy are divisible by 3 -> integer M!
  const dx = triple[0] * (scale === 3 ? 3 : 1);
  const dy = triple[1] * (scale === 3 ? 3 : 1);
  const len = triple[2] * (scale === 3 ? 3 : 1);
  // Pick A so (xA + 0.5*xB)/1.5 = xA + dx/3 is clean
  const xA = randInt(-3, 3);
  const yA = randInt(-3, 3);
  const xB = xA + dx;
  const yB = yA + dy;

  // Division in ratio 1:2 => lambda = 1/2 => M = A + (1/3)*(B-A)
  const mxNum = xA * 3 + dx;
  const myNum = yA * 3 + dy;

  return {
    id: `gen-7-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 7,
    moduleId: 'mod4',
    topicTag: 'Векторы и деление отрезка',
    title: 'Координаты вектора, длина и деление отрезка 1:2 (аналог Билета №7)',
    prompt: `Даны точки $A(${xA};\\; ${yA})$ и $B(${xB};\\; ${yB})$. Найдите координаты вектора $\\vec{AB}$, его длину $|\\vec{AB}|$ и координату $x_M$ точки $M$, делящей отрезок $AB$ в отношении $1:2$ (от $A$ к $B$).`,
    fields: [
      { label: 'Вектор AB (x; y)', placeholder: 'например 3; 4', acceptedAnswers: [`(${dx};${dy})`, `${dx};${dy}`, `${dx},${dy}`, `(${dx},${dy})`] },
      { label: 'Длина |AB|', placeholder: 'число', acceptedAnswers: [`${len}`] },
      { label: 'Координата $x_M$', placeholder: 'число или дробь', acceptedAnswers: fmtFracAccepted(mxNum, 3) },
    ],
    hints: [
      'Координаты вектора = «конец минус начало»: $\\vec{AB} = (x_B - x_A;\\; y_B - y_A)$.',
      'Деление в отношении $1:2$ означает $\\lambda = \\frac{1}{2}$: $x_M = \\frac{x_A + \\frac{1}{2}x_B}{1 + \\frac{1}{2}} = \\frac{2x_A + x_B}{3}$.',
    ],
    solutionSteps: [
      `Вектор: $\\vec{AB} = (${xB} - (${xA});\\; ${yB} - (${yA})) = (${dx};\\; ${dy})$.`,
      `Длина: $|\\vec{AB}| = \\sqrt{(${dx})^2 + (${dy})^2} = \\sqrt{${dx * dx + dy * dy}} = ${len}$.`,
      `Деление $1:2$: $x_M = \\frac{2\\cdot(${xA}) + (${xB})}{3} = ${fmtFracLatex(mxNum, 3)}$, $y_M = \\frac{2\\cdot(${yA}) + (${yB})}{3} = ${fmtFracLatex(myNum, 3)}$.`,
    ],
    finalAnswer: `$\\vec{AB}=(${dx};\\,${dy})$, $|\\vec{AB}|=${len}$, $M\\left(${fmtFracLatex(mxNum, 3)};\\; ${fmtFracLatex(myNum, 3)}\\right)$`,
    tip: 'Полезный лайфхак: для отношения m:n удобнее писать $x_M = \\frac{n\\cdot x_A + m\\cdot x_B}{m+n}$ — без трёхэтажных дробей!',
  };
}

function genTicket8(): GeneratedTicketTask {
  // Pythagorean triples with even dx, dy so midpoint is ALSO clean integers!
  const triple = pick([
    [6, 8, 10],
    [-6, 8, 10],
    [8, -6, 10],
    [10, -24, 26],
    [-8, -6, 10],
    [3, 4, 5],
    [5, -12, 13],
  ]);
  const xA = randInt(-5, 4);
  const yA = randInt(-5, 4);
  const xB = xA + triple[0];
  const yB = yA + triple[1];
  const dist = triple[2];
  const mx = (xA + xB) / 2;
  const my = (yA + yB) / 2;

  return {
    id: `gen-8-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 8,
    moduleId: 'mod4',
    topicTag: 'Расстояние и середина отрезка',
    title: 'Расстояние между точками и середина отрезка (аналог Билета №8)',
    prompt: `Даны точки $A(${xA};\\; ${yA})$ и $B(${xB};\\; ${yB})$. Найдите расстояние $|AB|$ и координаты середины $C$ отрезка $AB$.`,
    fields: [
      { label: 'Расстояние |AB|', placeholder: 'целое число', acceptedAnswers: [`${dist}`] },
      { label: 'Середина $x_C$', placeholder: 'число', acceptedAnswers: fmtFracAccepted(xA + xB, 2) },
      { label: 'Середина $y_C$', placeholder: 'число', acceptedAnswers: fmtFracAccepted(yA + yB, 2) },
    ],
    hints: [
      'Расстояние: $|AB| = \\sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}$.',
      'Середина отрезка — это среднее арифметическое координат: $x_C = \\frac{x_A + x_B}{2}$, $y_C = \\frac{y_A + y_B}{2}$.',
    ],
    solutionSteps: [
      `Разности координат: $\\Delta x = ${xB} - (${xA}) = ${triple[0]}$, $\\Delta y = ${yB} - (${yA}) = ${triple[1]}$.`,
      `Расстояние: $|AB| = \\sqrt{(${triple[0]})^2 + (${triple[1]})^2} = \\sqrt{${dist * dist}} = ${dist}$.`,
      `Середина: $x_C = \\frac{${xA} + (${xB})}{2} = ${mx}$, $y_C = \\frac{${yA} + (${yB})}{2} = ${my}$.`,
    ],
    finalAnswer: `$|AB| = ${dist}$, $C(${mx};\\; ${my})$`,
    tip: 'Запомни пифагоровы тройки: (3, 4, 5), (6, 8, 10), (5, 12, 13) — они экономят время на любом экзамене.',
  };
}

function genTicket9(): GeneratedTicketTask {
  const k = pick([-3, -2, 2, 3]);
  const c0 = randInt(-5, 5);
  const x0 = randInt(-2, 3);
  const y0 = randInt(-2, 3);
  // Given line: k*x - y + c0 = 0  => y = k*x + c0
  const bPar = y0 - k * x0;
  // Perpendicular: k_perp = -1/k => x + k*y + C_perp = 0 => C_perp = -(x0 + k*y0)
  const cPerp = -(x0 + k * y0);

  return {
    id: `gen-9-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 9,
    moduleId: 'mod4',
    topicTag: 'Прямая на плоскости',
    title: 'Параллельная и перпендикулярная прямые (аналог Билета №9)',
    prompt: `Составьте уравнения прямых, проходящих через точку $M(${x0};\\; ${y0})$: а) **параллельно** прямой $${fmtLineGeneral(k, -1, c0)}$; б) **перпендикулярно** ей.`,
    fields: [
      { label: 'Свободный член b (для y = kx + b параллельной)', placeholder: 'число', acceptedAnswers: [`${bPar}`] },
      { label: 'Угловой коэф. k⊥ перпендикулярной', placeholder: 'дробь, напр. -1/2', acceptedAnswers: fmtFracAccepted(-1, k) },
    ],
    hints: [
      `Выразите $y$ из исходного уравнения: $y = ${k}x ${term(c0, '')}$, значит $k_1 = ${k}$.`,
      'Для параллельной прямой $k_{\\parallel} = k_1$, для перпендикулярной $k_{\\perp} = -\\frac{1}{k_1}$. Подставьте точку $M$ в $y - y_0 = k(x - x_0)$.',
    ],
    solutionSteps: [
      `Перепишем исходную прямую: $${fmtSlopeIntercept(k, c0)} \\Rightarrow k_1 = ${k}$.`,
      `Параллельная ($k = ${k}$): $y - (${y0}) = ${k}(x - (${x0})) \\Rightarrow ${fmtSlopeIntercept(k, bPar)}$.`,
      `Перпендикулярная ($k_{\\perp} = ${fmtFracLatex(-1, k)}$): $y - (${y0}) = ${fmtFracLatex(-1, k)}(x - (${x0})) \\Rightarrow ${fmtLineGeneral(1, k, cPerp)}$.`,
    ],
    finalAnswer: `Параллельно: $${fmtSlopeIntercept(k, bPar)}$; перпендикулярно: $${fmtLineGeneral(1, k, cPerp)}$`,
    tip: 'Условие перпендикулярности: $k_1 \\cdot k_2 = -1$ («переверни дробь и смени знак»).',
  };
}

function genTicket10(): GeneratedTicketTask {
  // Clean angle pair with exact tan(phi) = 1 (45°) or 3, AND clean Pythagorean distance!
  const angleCase = pick([
    { k1: 2, k2: -1, b1: randInt(-3, 3), b2: randInt(-3, 4), tanVal: '3', deg: '71.57' },
    { k1: 3, k2: -2, b1: randInt(-2, 3), b2: randInt(-3, 3), tanVal: '1', deg: '45' },
    { k1: 2, k2: 0, b1: randInt(-2, 3), b2: randInt(-3, 3), tanVal: '2', deg: '63.43' },
  ]);
  // Clean point-to-line distance with A^2 + B^2 = 25 => denominator = 5, and numerator multiple of 5!
  const [A, B] = pick([[3, 4], [4, 3], [3, -4], [4, -3]]);
  const x0 = randInt(-2, 4);
  const y0 = randInt(-2, 4);
  const dist = pick([1, 2, 3, 4]);
  const sign = pick([1, -1]);
  const C = sign * dist * 5 - (A * x0 + B * y0);

  return {
    id: `gen-10-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 10,
    moduleId: 'mod4',
    topicTag: 'Угол и расстояние до прямой',
    title: 'Угол между прямыми и расстояние от точки до прямой (аналог Билета №10)',
    prompt: `1) Найдите $\\operatorname{tg}\\varphi$ (тангенс острого угла) между прямыми $${fmtSlopeIntercept(angleCase.k1, angleCase.b1)}$ и $${fmtSlopeIntercept(angleCase.k2, angleCase.b2)}$.\n2) Найдите расстояние $d$ от точки $P(${x0};\\; ${y0})$ до прямой $${fmtLineGeneral(A, B, C)}$.`,
    fields: [
      { label: 'tg(φ)', placeholder: 'число', acceptedAnswers: [angleCase.tanVal] },
      { label: 'Расстояние d', placeholder: 'целое число', acceptedAnswers: [`${dist}`] },
    ],
    hints: [
      'Тангенс острого угла: $\\operatorname{tg}\\varphi = \\left|\\frac{k_2 - k_1}{1 + k_1 k_2}\\right|$.',
      'Расстояние: $d = \\frac{|Ax_0 + By_0 + C|}{\\sqrt{A^2 + B^2}}$. Здесь $\\sqrt{A^2+B^2} = \\sqrt{9+16} = 5$.',
    ],
    solutionSteps: [
      `Угол: $k_1 = ${angleCase.k1},\\; k_2 = ${angleCase.k2} \\Rightarrow \\operatorname{tg}\\varphi = \\left|\\frac{${angleCase.k2} - (${angleCase.k1})}{1 + (${angleCase.k1})\\cdot(${angleCase.k2})}\\right| = ${angleCase.tanVal}$ ($\\varphi \\approx ${angleCase.deg}^\\circ$).`,
      `Расстояние: $d = \\frac{|(${A})\\cdot(${x0}) + (${B})\\cdot(${y0}) + (${C})|}{\\sqrt{(${A})^2 + (${B})^2}} = \\frac{|${sign * dist * 5}|}{5} = ${dist}$.`,
    ],
    finalAnswer: `$\\operatorname{tg}\\varphi = ${angleCase.tanVal}$, $d = ${dist}$`,
    tip: 'В формуле расстояния никогда не забывай модуль в числителе и корень $\\sqrt{A^2+B^2}$ в знаменателе.',
  };
}

function genTicket11(): GeneratedTicketTask {
  const ea = pick([2, 3, 4, 5]);
  const eb = pick([2, 3, 4, 5].filter((v) => v !== ea));
  const ha = pick([2, 3, 4, 5]);
  const hb = pick([2, 3, 4]);
  const hScale = ha * ha * hb * hb;
  const cx = randInt(-4, 4);
  const cy = randInt(-4, 4);
  const R = pick([3, 4, 5, 6]);

  return {
    id: `gen-11-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 11,
    moduleId: 'mod4',
    topicTag: 'Кривые 2-го порядка',
    title: 'Определение типа и параметров кривых (аналог Билета №11)',
    prompt: `Определите тип кривой и параметры:\nа) $\\frac{x^2}{${ea * ea}} + \\frac{y^2}{${eb * eb}} = 1$ (найдите полуось $a$);\nб) $${hb * hb}x^2 - ${ha * ha}y^2 = ${hScale}$ (приведите к каноническому виду и найдите полуось $b$);\nв) $${fmtParenShift('x', cx)} + ${fmtParenShift('y', cy)} = ${R * R}$ (найдите радиус $R$).`,
    fields: [
      { label: 'а) полуось a (эллипс)', placeholder: 'число', acceptedAnswers: [`${ea}`] },
      { label: 'б) полуось b (гипербола)', placeholder: 'число', acceptedAnswers: [`${hb}`] },
      { label: 'в) радиус R (окружность)', placeholder: 'число', acceptedAnswers: [`${R}`] },
    ],
    hints: [
      'В каноническом уравнении эллипса под $x^2$ стоит $a^2$, под $y^2$ — $b^2$. Не забудьте извлечь корень!',
      `В пункте (б) разделите всё уравнение на $${hScale}$, чтобы справа получилась $1$.`,
    ],
    solutionSteps: [
      `а) Знак «+» и разные знаменатели $\\Rightarrow$ **эллипс**, центр $(0;0)$, $a = \\sqrt{${ea * ea}} = ${ea}$, $b = \\sqrt{${eb * eb}} = ${eb}$.`,
      `б) Делим на $${hScale}$: $\\frac{x^2}{${ha * ha}} - \\frac{y^2}{${hb * hb}} = 1$ $\\Rightarrow$ знак «−» — это **гипербола**, центр $(0;0)$, $a = ${ha}$, $b = ${hb}$.`,
      `в) Одинаковые коэффициенты при квадратах $\\Rightarrow$ **окружность**, центр $(${cx};\\; ${cy})$, радиус $R = \\sqrt{${R * R}} = ${R}$.`,
    ],
    finalAnswer: `а) эллипс $a=${ea}, b=${eb}$; б) гипербола $a=${ha}, b=${hb}$; в) окружность $(${cx};${cy}), R=${R}$`,
    tip: 'Смотри на знаки: «+» с равными коэфф. = окружность, «+» с разными = эллипс, «−» = гипербола, один квадрат = парабола.',
  };
}

function genTicket12(): GeneratedTicketTask {
  const start = randInt(1, 3);
  const A = [start, start + 1, start + 2, start + 3, start + 4];
  const B = [start + 1, start + 3, start + 5, start + 6];
  const union = Array.from(new Set([...A, ...B])).sort((a, b) => a - b);
  const inter = A.filter((v) => B.includes(v));
  const diffAB = A.filter((v) => !B.includes(v));

  return {
    id: `gen-12-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 12,
    moduleId: 'mod5',
    topicTag: 'Множества',
    title: 'Операции над множествами (аналог Билета №12)',
    prompt: `Даны множества $A = ${fmtSet(A)}$ и $B = ${fmtSet(B)}$. Найдите $A \\cup B$, $A \\cap B$ и $A \\setminus B$.`,
    fields: [
      { label: 'A ∩ B (через запятую)', placeholder: 'например 2, 4', acceptedAnswers: acceptedSetStrings(inter) },
      { label: 'A \\ B (через запятую)', placeholder: 'например 1, 3, 5', acceptedAnswers: acceptedSetStrings(diffAB) },
    ],
    hints: [
      '$A \\cap B$ (пересечение) — только ОБЩИЕ элементы, которые есть и в $A$, и в $B$.',
      '$A \\setminus B$ (разность) — берём $A$ и вычёркиваем из него всё, что встречается в $B$.',
    ],
    solutionSteps: [
      `Объединение $A \\cup B$ (все элементы без повторов): $${fmtSet(union)}$.`,
      `Пересечение $A \\cap B$ (общие элементы): $${fmtSet(inter)}$.`,
      `Разность $A \\setminus B$ (только в $A$, но не в $B$): $${fmtSet(diffAB)}$.`,
    ],
    finalAnswer: `$A\\cup B=${fmtSet(union)}$, $A\\cap B=${fmtSet(inter)}$, $A\\setminus B=${fmtSet(diffAB)}$`,
    tip: 'Чашка вверх $\\cup$ — «собирает всё вместе» (ИЛИ), арка вниз $\\cap$ — «только общее» (И).',
  };
}

function genTicket13(): GeneratedTicketTask {
  const shift = randInt(-3, 0);
  const A = [shift, shift + 1, shift + 2, shift + 3, shift + 4];
  const B = [shift + 2, shift + 3, shift + 4, shift + 5, shift + 6];
  const union = Array.from(new Set([...A, ...B])).sort((a, b) => a - b);
  const inter = A.filter((v) => B.includes(v));
  const diffAB = A.filter((v) => !B.includes(v));
  const diffBA = B.filter((v) => !A.includes(v));

  return {
    id: `gen-13-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 13,
    moduleId: 'mod5',
    topicTag: 'Операции над множествами',
    title: 'Полный набор операций и диаграмма Венна (аналог Билета №13)',
    prompt: `Даны множества $A = ${fmtSet(A)}$ и $B = ${fmtSet(B)}$. Найдите $A \\cup B$, $A \\cap B$, $A \\setminus B$ и $B \\setminus A$.`,
    fields: [
      { label: 'A \\ B', placeholder: 'элементы через запятую', acceptedAnswers: acceptedSetStrings(diffAB) },
      { label: 'B \\ A', placeholder: 'элементы через запятую', acceptedAnswers: acceptedSetStrings(diffBA) },
      { label: 'Мощность |A ∪ B|', placeholder: 'число элементов', acceptedAnswers: [`${union.length}`] },
    ],
    hints: [
      '$A \\setminus B$ и $B \\setminus A$ — это РАЗНЫЕ множества: сначала вычитаем $B$ из $A$, потом наоборот.',
      'Проверьте по формуле: $|A \\cup B| = |A| + |B| - |A \\cap B|$.',
    ],
    solutionSteps: [
      `$A \\cup B = ${fmtSet(union)}$ (мощность ${union.length}).`,
      `$A \\cap B = ${fmtSet(inter)}$ (центральная область диаграммы Венна).`,
      `$A \\setminus B = ${fmtSet(diffAB)}$ (левый полумесяц), $B \\setminus A = ${fmtSet(diffBA)}$ (правый полумесяц).`,
    ],
    finalAnswer: `$A\\cup B=${fmtSet(union)}$, $A\\cap B=${fmtSet(inter)}$, $A\\setminus B=${fmtSet(diffAB)}$, $B\\setminus A=${fmtSet(diffBA)}$`,
    tip: 'На диаграмме Эйлера-Венна начинай заполнять с центра ($A \\cap B$), а потом раскладывай остатки влево и вправо.',
  };
}

function genTicket14(): GeneratedTicketTask {
  const c = pick([1, 2, 3, 4]);
  const ans = pick([2, 3, 4, 5, 6]);
  const a = c * ans;
  const b = randInt(1, 9);
  const d = randInt(1, 9);

  return {
    id: `gen-14-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 14,
    moduleId: 'mod6',
    topicTag: 'Предел последовательности',
    title: 'Предел числовой последовательности при n → ∞ (аналог Билета №14)',
    prompt: `Вычислите предел последовательности: $$\\lim_{n \\to \\infty} \\frac{${a}n + ${b}}{${c === 1 ? '' : c}n + ${d}}$$`,
    fields: [{ label: 'Предел', placeholder: 'целое число', acceptedAnswers: [`${ans}`] }],
    hints: [
      'Здесь неопределённость $\\left[\\frac{\\infty}{\\infty}\\right]$. Разделите числитель и знаменатель на старшую степень $n$.',
      'Все дроби вида $\\frac{\\text{число}}{n}$ при $n \\to \\infty$ стремятся к нулю.',
    ],
    solutionSteps: [
      `Делим числитель и знаменатель на $n$: $\\lim_{n \\to \\infty} \\frac{${a} + \\frac{${b}}{n}}{${c} + \\frac{${d}}{n}}$.`,
      `Так как $\\frac{${b}}{n} \\to 0$ и $\\frac{${d}}{n} \\to 0$, остаётся отношение старших коэффициентов: $\\frac{${a}}{${c}} = ${ans}$.`,
    ],
    finalAnswer: `$${ans}$`,
    tip: 'Если степени числителя и знаменателя равны, ответ при $n \\to \\infty$ всегда равен отношению коэффициентов при старших степенях!',
  };
}

function genTicket15(): GeneratedTicketTask {
  const a = pick([2, 3, 4, 5, 6]);
  const p = pick([2, 3, 4, 6, 8]);
  const r = pick([2, 4, 5, 10]);
  const g = gcd(p, r);
  const q = randInt(1, 5);
  const s = randInt(1, 7);

  return {
    id: `gen-15-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 15,
    moduleId: 'mod6',
    topicTag: 'Предел функции',
    title: 'Предел в точке (0/0) и на бесконечности (аналог Билета №15)',
    prompt: `Вычислите два предела:\nа) $\\lim_{x \\to ${a}} \\frac{x^2 - ${a * a}}{x - ${a}}$;\nб) $\\lim_{x \\to \\infty} \\frac{${p}x^3 - ${q}x}{${r}x^3 + ${s}}$.`,
    fields: [
      { label: 'а) предел при x → ' + a, placeholder: 'число', acceptedAnswers: [`${2 * a}`] },
      { label: 'б) предел при x → ∞', placeholder: 'дробь или десятичное', acceptedAnswers: fmtFracAccepted(p, r) },
    ],
    hints: [
      `В (а) примените формулу разности квадратов: $x^2 - ${a * a} = (x - ${a})(x + ${a})$ и сократите $(x - ${a})$.`,
      'В (б) степени числителя и знаменателя равны ($x^3$), разделите всё на $x^3$.',
    ],
    solutionSteps: [
      `а) Неопределённость $[0/0]$: $\\lim_{x\\to ${a}} \\frac{(x-${a})(x+${a})}{x-${a}} = \\lim_{x\\to ${a}}(x+${a}) = ${a}+${a} = ${2 * a}$.`,
      `б) Неопределённость $[\\infty/\\infty]$: делим на $x^3$, получаем $\\frac{${p} - 0}{${r} + 0} = ${fmtFracLatex(p / g, r / g)}$.`,
    ],
    finalAnswer: `а) $${2 * a}$; б) $${fmtFracLatex(p, r)}$`,
    tip: 'В пределе $[0/0]$ с многочленами всегда ищи «вредную скобку» $(x - x_0)$ и сокращай её.',
  };
}

function genTicket16(): GeneratedTicketTask {
  const a = pick([2, 3, 4, 5]);
  const signPlus = pick([true, false]);
  const remPoint = signPlus ? -a : a;
  const infPoint = signPlus ? a : -a;
  const numExpr = signPlus ? `x + ${a}` : `x - ${a}`;
  const limValDen = signPlus ? -2 * a : 2 * a;

  return {
    id: `gen-16-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 16,
    moduleId: 'mod6',
    topicTag: 'Непрерывность и точки разрыва',
    title: 'Исследование на непрерывность и тип разрывов (аналог Билета №16)',
    prompt: `Исследуйте функцию $f(x) = \\frac{${numExpr}}{x^2 - ${a * a}}$ на непрерывность: найдите точку **устранимого** разрыва (1-го рода) и точку разрыва **2-го рода**.`,
    fields: [
      { label: 'Точка устранимого разрыва x', placeholder: 'число', acceptedAnswers: [`${remPoint}`] },
      { label: 'Точка разрыва 2-го рода x', placeholder: 'число', acceptedAnswers: [`${infPoint}`] },
    ],
    hints: [
      `Разложите знаменатель: $x^2 - ${a * a} = (x - ${a})(x + ${a})$. Обе точки $x = \\pm ${a}$ не входят в область определения.`,
      'Если скобка СОКРАЩАЕТСЯ — там конечный предел (устранимый разрыв). Если остаётся в знаменателе — там $\\pm\\infty$ (разрыв 2-го рода).',
    ],
    solutionSteps: [
      `Знаменатель обращается в $0$ при $x = -${a}$ и $x = ${a}$.`,
      `При $x \\to ${remPoint}$ скобка $(${numExpr})$ сокращается: $\\lim_{x\\to ${remPoint}} \\frac{1}{x ${infPoint > 0 ? `- ${infPoint}` : `+ ${-infPoint}`}} = ${fmtFracLatex(1, limValDen)}$ (конечный предел $\\Rightarrow$ **устранимый разрыв 1-го рода**).`,
      `При $x \\to ${infPoint}$ знаменатель стремится к $0$, а числитель — нет: односторонние пределы равны $\\mp\\infty$ $\\Rightarrow$ **разрыв 2-го рода**.`,
    ],
    finalAnswer: `$x = ${remPoint}$ — устранимый разрыв; $x = ${infPoint}$ — разрыв 2-го рода`,
    tip: 'Простая запоминалка: скобка сократилась = «дырка» (устранимый), осталась в знаменателе = «стена-асимптота» (2-й род).',
  };
}

function genTicket17(): GeneratedTicketTask {
  const a = pick([1, 2]);
  const b = pick([2, 3, 4, 5]);
  const c = randInt(1, 5);
  const x0 = pick([1, -1, 2]);
  // f(x) = a*x^4 - b*x^2 + c*x
  const fp = (x: number) => 4 * a * x * x * x - 2 * b * x + c;
  const val = fp(x0);

  return {
    id: `gen-17-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 17,
    moduleId: 'mod7',
    topicTag: 'Производная и её смысл',
    title: 'Производная многочлена в точке (аналог Билета №17)',
    prompt: `Найдите производную функции $f(x) = ${a === 1 ? '' : a}x^4 - ${b}x^2 + ${c}x$ и вычислите значение $f'(${x0})$.`,
    fields: [{ label: `f'(${x0})`, placeholder: 'целое число', acceptedAnswers: [`${val}`] }],
    hints: [
      'Применяем степенную формулу $(x^n)\' = n x^{n-1}$ к каждому слагаемому отдельно.',
      `Здесь $f'(x) = ${4 * a}x^3 - ${2 * b}x + ${c}$. Осталось подставить $x = ${x0}$.`,
    ],
    solutionSteps: [
      `Дифференцируем почленно: $f'(x) = ${4 * a}x^3 - ${2 * b}x + ${c}$.`,
      `Подставляем $x = ${x0}$: $f'(${x0}) = ${4 * a}\\cdot(${x0})^3 - ${2 * b}\\cdot(${x0}) + ${c} = ${val}$.`,
      `Геометрический смысл: угловой коэффициент касательной в точке $x=${x0}$ равен $k = \\operatorname{tg}\\alpha = ${val}$ (${val > 0 ? 'функция возрастает, угол острый' : val < 0 ? 'функция убывает, угол тупой' : 'касательная горизонтальна'}).`,
    ],
    finalAnswer: `$f'(x) = ${4 * a}x^3 - ${2 * b}x + ${c}$, $f'(${x0}) = ${val}$`,
    tip: 'Всегда проговаривай геометрический смысл: $f\'(x_0) = k = \\operatorname{tg}\\alpha$ — это тангенс угла наклона касательной.',
  };
}

function genTicket18(): GeneratedTicketTask {
  const a = pick([2, 3, 4]);
  const b = pick([1, 2, 3, 5]);
  const n = pick([3, 4, 5, 6]);
  // Quotient: (p*x + q)/(x - d), derivative = (-p*d - q)/(x - d)^2
  const p = pick([2, 3, 4]);
  const q = pick([1, 2, 3]);
  const d = pick([1, 2, 3]);
  const numQuot = -p * d - q;

  return {
    id: `gen-18-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 18,
    moduleId: 'mod7',
    topicTag: 'Правила дифференцирования',
    title: 'Сложная функция и частное (аналог Билета №18)',
    prompt: `Найдите производные:\nа) $f(x) = (${a}x - ${b})^{${n}}$ — чему равен коэффициент перед скобкой $(${a}x - ${b})^{${n - 1}}$?\nб) $g(x) = \\frac{${p}x + ${q}}{x - ${d}}$ — чему равен числитель дроби $g'(x) = \\frac{?}{(x - ${d})^2}$?`,
    fields: [
      { label: 'а) коэффициент перед скобкой', placeholder: 'число', acceptedAnswers: [`${a * n}`] },
      { label: 'б) числитель g\'(x)', placeholder: 'число', acceptedAnswers: [`${numQuot}`] },
    ],
    hints: [
      `В (а) правило матрёшки: $((${a}x - ${b})^{${n}})' = ${n}(${a}x - ${b})^{${n - 1}} \\cdot (${a}x - ${b})'$. Не забудьте умножить на ${a}!`,
      'В (б) правило частного: $\\left(\\frac{u}{v}\\right)\' = \\frac{u\'v - uv\'}{v^2}$.',
    ],
    solutionSteps: [
      `а) $f'(x) = ${n}(${a}x - ${b})^{${n - 1}} \\cdot ${a} = ${a * n}(${a}x - ${b})^{${n - 1}}$.`,
      `б) $g'(x) = \\frac{${p}(x - ${d}) - (${p}x + ${q})\\cdot 1}{(x - ${d})^2} = \\frac{${p}x - ${p * d} - ${p}x - ${q}}{(x - ${d})^2} = \\frac{${numQuot}}{(x - ${d})^2}$.`,
    ],
    finalAnswer: `а) $${a * n}(${a}x - ${b})^{${n - 1}}$; б) $\\frac{${numQuot}}{(x - ${d})^2}$`,
    tip: '90% ошибок в сложной функции — забыть домножить на производную внутренней скобки!',
  };
}

function genTicket19(): GeneratedTicketTask {
  // Clean 2nd derivative + SUPER CLEAN mental-math differential sqrt(k^2 + dx)
  const a = pick([1, 2]);
  const b = pick([2, 3, 4]);
  const xEval = pick([1, 2]);
  const f2Val = 12 * a * xEval * xEval - 2 * b;

  const approxCase = pick([
    { x0: 4, root: 2, dx: 0.2, ans: '2.05' },   // 2 + 0.2/4 = 2.05
    { x0: 4, root: 2, dx: 0.1, ans: '2.025' },  // 2 + 0.1/4 = 2.025
    { x0: 9, root: 3, dx: 0.6, ans: '3.1' },    // 3 + 0.6/6 = 3.1
    { x0: 9, root: 3, dx: 0.3, ans: '3.05' },   // 3 + 0.3/6 = 3.05
    { x0: 16, root: 4, dx: 0.8, ans: '4.1' },   // 4 + 0.8/8 = 4.1
    { x0: 25, root: 5, dx: 0.5, ans: '5.05' },  // 5 + 0.5/10 = 5.05
  ]);
  const targetVal = (approxCase.x0 + approxCase.dx).toFixed(1);

  return {
    id: `gen-19-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 19,
    moduleId: 'mod7',
    topicTag: 'Вторая производная и дифференциал',
    title: 'Вторая производная и приближение корня (аналог Билета №19)',
    prompt: `1) Для $f(x) = ${a === 1 ? '' : a}x^4 - ${b}x^2 + x$ найдите $f''(${xEval})$.\n2) Вычислите приближённо $\\sqrt{${targetVal}}$ с помощью дифференциала.`,
    fields: [
      { label: `f''(${xEval})`, placeholder: 'число', acceptedAnswers: [`${f2Val}`] },
      { label: `Приближение √${targetVal}`, placeholder: 'десятичное, напр. 2.05', acceptedAnswers: [approxCase.ans, approxCase.ans.replace('.', ',')], numericTolerance: 0.005 },
    ],
    hints: [
      `Возьмите производную два раза: $f'(x) = ${4 * a}x^3 - ${2 * b}x + 1$, затем $f''(x) = ${12 * a}x^2 - ${2 * b}$.`,
      `Для корня возьмите $x_0 = ${approxCase.x0}$, $\\Delta x = ${approxCase.dx}$ и формулу $\\sqrt{x_0 + \\Delta x} \\approx \\sqrt{x_0} + \\frac{\\Delta x}{2\\sqrt{x_0}}$.`,
    ],
    solutionSteps: [
      `Первая и вторая производные: $f'(x) = ${4 * a}x^3 - ${2 * b}x + 1$, $f''(x) = ${12 * a}x^2 - ${2 * b} \\Rightarrow f''(${xEval}) = ${f2Val}$.`,
      `Дифференциал для $\\sqrt{${targetVal}}$: $x_0 = ${approxCase.x0},\\; \\Delta x = ${approxCase.dx}$, $g(x_0) = ${approxCase.root}$, $g'(x_0) = \\frac{1}{2\\cdot${approxCase.root}} = \\frac{1}{${2 * approxCase.root}}$.`,
      `$\\sqrt{${targetVal}} \\approx ${approxCase.root} + \\frac{${approxCase.dx}}{${2 * approxCase.root}} = ${approxCase.ans}$.`,
    ],
    finalAnswer: `$f''(${xEval}) = ${f2Val}$; $\\sqrt{${targetVal}} \\approx ${approxCase.ans}$`,
    tip: 'Всегда выбирай ближайшее «красивое» число $x_0$, из которого корень извлекается нацело (4, 9, 16, 25)!',
  };
}

function genTicket20(): GeneratedTicketTask {
  // Backwards from integer critical points r1 < r2!
  // f'(x) = 3(x - r1)(x - r2) = 3x^2 - 3(r1+r2)x + 3*r1*r2
  // To avoid 1/2 fractions in f(x), ensure (r1 + r2) is EVEN!
  const pair = pick([
    [-1, 3],
    [-2, 2],
    [-1, 1],
    [0, 2],
    [-2, 4],
    [1, 3],
  ]);
  const [r1, r2] = pair;
  const bCoef = -(3 * (r1 + r2)) / 2; // integer because r1+r2 is even!
  const cCoef = 3 * r1 * r2;
  const dCoef = randInt(-3, 5);
  const f = (x: number) => x * x * x + bCoef * x * x + cCoef * x + dCoef;
  const fMax = f(r1);
  const fMin = f(r2);

  const expr = `x^3${term(bCoef, 'x^2')}${term(cCoef, 'x')}${term(dCoef, '')}`;

  return {
    id: `gen-20-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 20,
    moduleId: 'mod7',
    topicTag: 'Экстремумы и монотонность',
    title: 'Интервалы монотонности и экстремумы (аналог Билета №20)',
    prompt: `Найдите точки экстремума ($x_{\\max}$ и $x_{\\min}$) и значение минимума $f(x_{\\min})$ функции $$f(x) = ${expr}$$`,
    fields: [
      { label: 'Точка максимума $x_{\\max}$', placeholder: 'число', acceptedAnswers: [`${r1}`] },
      { label: 'Точка минимума $x_{\\min}$', placeholder: 'число', acceptedAnswers: [`${r2}`] },
      { label: 'Значение $f(x_{\\min})$', placeholder: 'число', acceptedAnswers: [`${fMin}`] },
    ],
    hints: [
      `Найдите производную $f'(x) = 3x^2${term(2 * bCoef, 'x')}${term(cCoef, '')}$ и вынесите $3$ за скобку.`,
      'Ветви параболы $f\'(x)$ направлены вверх, значит знаки производной: «+», «−», «+». Слева — максимум, справа — минимум!',
    ],
    solutionSteps: [
      `$f'(x) = 3(x - (${r1}))(x - (${r2})) = 0 \\Rightarrow x_1 = ${r1},\\; x_2 = ${r2}$.`,
      `Знаки $f'(x)$: $(+ )$ на $(-\\infty; ${r1})$, $(-)$ на $(${r1}; ${r2})$, $(+)$ на $(${r2}; +\\infty)$.`,
      `Смена «+» на «−» в $x_{\\max} = ${r1}$ ($f(${r1}) = ${fMax}$); смена «−» на «+» в $x_{\\min} = ${r2}$ ($f(${r2}) = ${fMin}$).`,
    ],
    finalAnswer: `$x_{\\max} = ${r1}\\;(f=${fMax})$, $x_{\\min} = ${r2}\\;(f=${fMin})$`,
    tip: 'У кубической функции с $+x^3$ всегда сначала идёт максимум (слева), а потом минимум (справа)!',
  };
}

function genTicket21(): GeneratedTicketTask {
  // Backwards from clean cubic on [0; B]
  const cfg = pick([
    { r1: 1, r2: 3, a: 0, b: 4 },
    { r1: 0, r2: 2, a: -1, b: 3 },
    { r1: 1, r2: 3, a: 0, b: 3 },
    { r1: -1, r2: 1, a: -2, b: 2 },
  ]);
  const bCoef = -(3 * (cfg.r1 + cfg.r2)) / 2;
  const cCoef = 3 * cfg.r1 * cfg.r2;
  const f = (x: number) => x * x * x + bCoef * x * x + cCoef * x;
  const pts = Array.from(new Set([cfg.a, cfg.b, cfg.r1, cfg.r2])).filter(
    (x) => x >= cfg.a && x <= cfg.b
  );
  const vals = pts.map((x) => ({ x, y: f(x) }));
  const maxVal = Math.max(...vals.map((v) => v.y));
  const minVal = Math.min(...vals.map((v) => v.y));
  const expr = `x^3${term(bCoef, 'x^2')}${term(cCoef, 'x')}`;

  return {
    id: `gen-21-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 21,
    moduleId: 'mod7',
    topicTag: 'Наибольшее и наименьшее на отрезке',
    title: 'Наибольшее и наименьшее значение на отрезке (аналог Билета №21)',
    prompt: `Найдите наибольшее и наименьшее значения функции $f(x) = ${expr}$ на отрезке $[${cfg.a};\\; ${cfg.b}]$.`,
    fields: [
      { label: 'Наибольшее значение (max)', placeholder: 'число', acceptedAnswers: [`${maxVal}`] },
      { label: 'Наименьшее значение (min)', placeholder: 'число', acceptedAnswers: [`${minVal}`] },
    ],
    hints: [
      'Найдите критические точки из $f\'(x) = 0$ и оставьте только те, что лежат внутри отрезка.',
      'Подставьте в САМУ функцию $f(x)$ критические точки И оба конца отрезка, затем выберите максимум и минимум.',
    ],
    solutionSteps: [
      `$f'(x) = 3(x - (${cfg.r1}))(x - (${cfg.r2})) = 0 \\Rightarrow x = ${cfg.r1},\\; ${cfg.r2}$.`,
      `Вычисляем значения в точках: ${vals.map((v) => `$f(${v.x}) = ${v.y}$`).join(', ')}.`,
      `Выбираем наибольшее и наименьшее: $\\max = ${maxVal}$, $\\min = ${minVal}$.`,
    ],
    finalAnswer: `$\\max = ${maxVal}$, $\\min = ${minVal}$`,
    tip: 'Частая ошибка — забыть проверить концы отрезка! На отрезке максимум часто достигается именно на границе.',
  };
}

function genTicket22(): GeneratedTicketTask {
  const k = pick([1, 2, 3]);
  const c = 3 * k * k;
  const fMax = 2 * k * k * k;
  const fMin = -fMax;

  return {
    id: `gen-22-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 22,
    moduleId: 'mod7',
    topicTag: 'Исследование функции',
    title: 'Исследование кубической функции (аналог Билета №22)',
    prompt: `Исследуйте нечётную функцию $f(x) = x^3 - ${c}x$: найдите положительную критическую точку $x_{\\min}$, значение минимума $f(x_{\\min})$ и точку перегиба $x_{\\text{перег}}$.`,
    fields: [
      { label: 'Точка минимума $x_{\\min}$', placeholder: 'число', acceptedAnswers: [`${k}`] },
      { label: 'Минимум $f(x_{\\min})$', placeholder: 'число', acceptedAnswers: [`${fMin}`] },
      { label: 'Точка перегиба x', placeholder: 'число', acceptedAnswers: ['0'] },
    ],
    hints: [
      `Найдите $f'(x) = 3x^2 - ${c} = 3(x^2 - ${k * k}) = 0$.`,
      'Точка перегиба находится из $f\'\'(x) = 6x = 0$.',
    ],
    solutionSteps: [
      `Область определения $\\mathbb{R}$, функция нечётная ($f(-x) = -f(x)$). Нули: $x = 0, \\pm ${k}\\sqrt{3}$.`,
      `$f'(x) = 3(x - ${k})(x + ${k}) = 0 \\Rightarrow x_{\\max} = -${k}\\;(f=${fMax})$, $x_{\\min} = ${k}\\;(f=${fMin})$.`,
      `Возрастает на $(-\\infty; -${k}]$ и $[${k}; +\\infty)$, убывает на $[-${k}; ${k}]$. $f''(x) = 6x = 0 \\Rightarrow$ перегиб в $(0; 0)$.`,
    ],
    finalAnswer: `$x_{\\max}=-${k}\\;(y=${fMax})$, $x_{\\min}=${k}\\;(y=${fMin})$, перегиб $(0;0)$`,
    tip: 'У любой функции вида $x^3 - 3k^2 x$ график симметричен относительно $(0;0)$ — это сразу облегчает построение!',
  };
}

function genTicket23(): GeneratedTicketTask {
  // Coefficients are multiples of 3 and 2 so antiderivative has ZERO fractions!
  const a = pick([1, 2, 3, 4]);
  const b = pick([1, 2, 3, 4, 5]);
  const c = randInt(1, 6);
  const signB = pick([1, -1]);
  const bSigned = signB * b;
  const expr = `${3 * a}x^2 ${term(2 * bSigned, 'x')} + ${c}`;
  const ans = `${a === 1 ? '' : a}x^3${term(bSigned, 'x^2')}+${c}x+C`.replace(/\s+/g, '');

  return {
    id: `gen-23-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 23,
    moduleId: 'mod8',
    topicTag: 'Неопределённый интеграл',
    title: 'Непосредственное интегрирование многочлена (аналог Билета №23)',
    prompt: `Вычислите неопределённый интеграл: $$\\int (${expr})\\,dx$$ и проверьте ответ дифференцированием.`,
    fields: [
      { label: 'Коэффициент при x³', placeholder: 'число', acceptedAnswers: [`${a}`] },
      { label: 'Коэффициент при x²', placeholder: 'число со знаком', acceptedAnswers: [`${bSigned}`] },
      { label: 'Коэффициент при x', placeholder: 'число', acceptedAnswers: [`${c}`] },
    ],
    hints: [
      'Используйте формулу $\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C$ для каждого слагаемого.',
      'Не забудьте константу $+C$ в полной записи ответа на экзамене!',
    ],
    solutionSteps: [
      `$\\int ${3 * a}x^2\\,dx = ${3 * a}\\cdot\\frac{x^3}{3} = ${a === 1 ? '' : a}x^3$.`,
      `$\\int (${2 * bSigned}x)\\,dx = ${2 * bSigned}\\cdot\\frac{x^2}{2} = ${bSigned}x^2$; $\\int ${c}\\,dx = ${c}x$.`,
      `Итог: $${a === 1 ? '' : a}x^3 ${term(bSigned, 'x^2')} + ${c}x + C$. Проверка производной возвращает $(${expr})$.`,
    ],
    finalAnswer: `$${ans.replace(/\+/g, ' + ').replace(/-/g, ' - ')}$`,
    tip: 'Интеграл всегда проверяй обратной операцией — возьми производную от своего ответа!',
  };
}

function genTicket24(): GeneratedTicketTask {
  const a = pick([2, 3, 4]);
  const b = randInt(1, 5);
  const n = pick([3, 4, 5]);
  const c = randInt(1, 5);
  const m = pick([2, 3, 4]);
  const den1 = a * (n + 1);
  const den2 = 2 * (m + 1);

  return {
    id: `gen-24-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 24,
    moduleId: 'mod8',
    topicTag: 'Метод замены переменной',
    title: 'Интегрирование заменой переменной (аналог Билета №24)',
    prompt: `Вычислите интегралы методом замены переменной:\nа) $\\int (${a}x + ${b})^{${n}}\\,dx = \\frac{(${a}x + ${b})^{${n + 1}}}{?} + C$\nб) $\\int x(x^2 + ${c})^{${m}}\\,dx = \\frac{(x^2 + ${c})^{${m + 1}}}{?} + C$\nВведите знаменатели в обоих ответах.`,
    fields: [
      { label: 'а) знаменатель дроби', placeholder: 'целое число', acceptedAnswers: [`${den1}`] },
      { label: 'б) знаменатель дроби', placeholder: 'целое число', acceptedAnswers: [`${den2}`] },
    ],
    hints: [
      `В (а) замена $t = ${a}x + ${b} \\Rightarrow dt = ${a}\\,dx \\Rightarrow dx = \\frac{dt}{${a}}$.`,
      `В (б) замена $t = x^2 + ${c} \\Rightarrow dt = 2x\\,dx \\Rightarrow x\\,dx = \\frac{dt}{2}$.`,
    ],
    solutionSteps: [
      `а) $t = ${a}x + ${b}$, $dx = \\frac{dt}{${a}}$: $\\frac{1}{${a}}\\int t^{${n}}\\,dt = \\frac{t^{${n + 1}}}{${a}\\cdot${n + 1}} + C = \\frac{(${a}x+${b})^{${n + 1}}}{${den1}} + C$.`,
      `б) $t = x^2 + ${c}$, $x\\,dx = \\frac{dt}{2}$: $\\frac{1}{2}\\int t^{${m}}\\,dt = \\frac{t^{${m + 1}}}{2\\cdot${m + 1}} + C = \\frac{(x^2+${c})^{${m + 1}}}{${den2}} + C$.`,
    ],
    finalAnswer: `а) $\\frac{(${a}x+${b})^{${n + 1}}}{${den1}} + C$; б) $\\frac{(x^2+${c})^{${m + 1}}}{${den2}} + C$`,
    tip: 'При линейной замене $(ax+b)^n$ всегда дели результат на коэффициент $a$ перед $x$!',
  };
}

function genTicket25(): GeneratedTicketTask {
  // Clean integer definite integral & clean area under k*x^2!
  const k = pick([3, 6]);
  const a1 = pick([0, 1]);
  const b1 = a1 + pick([2, 3]);
  const c1 = randInt(1, 4);
  // ∫_{a1}^{b1} (k*x^2 + 2*c1*x) dx = [ (k/3)x^3 + c1*x^2 ]_{a1}^{b1} -> exact integer!
  const F1 = (x: number) => (k / 3) * x * x * x + c1 * x * x;
  const int1 = F1(b1) - F1(a1);

  const areaCfg = pick([
    { coeff: 3, lo: 0, hi: 2, area: 8 },
    { coeff: 3, lo: 1, hi: 2, area: 7 },
    { coeff: 3, lo: 1, hi: 3, area: 26 },
    { coeff: 6, lo: 0, hi: 2, area: 16 },
    { coeff: 3, lo: 0, hi: 3, area: 27 },
  ]);

  return {
    id: `gen-25-${Date.now()}-${randInt(10, 99)}`,
    ticketNumber: 25,
    moduleId: 'mod8',
    topicTag: 'Определённый интеграл и площадь',
    title: 'Формула Ньютона–Лейбница и площадь (аналог Билета №25)',
    prompt: `1) Вычислите определённый интеграл $\\int_{${a1}}^{${b1}} (${k}x^2 + ${2 * c1}x)\\,dx$.\n2) Найдите площадь фигуры, ограниченной параболой $y = ${areaCfg.coeff}x^2$, осью $Ox$ и прямыми $x = ${areaCfg.lo},\\; x = ${areaCfg.hi}$.`,
    fields: [
      { label: 'Значение интеграла', placeholder: 'целое число', acceptedAnswers: [`${int1}`] },
      { label: 'Площадь фигуры S', placeholder: 'целое число', acceptedAnswers: [`${areaCfg.area}`] },
    ],
    hints: [
      'Формула Ньютона–Лейбница: $\\int_a^b f(x)\\,dx = F(b) - F(a)$ — сначала подставляем ВЕРХНИЙ предел, потом вычитаем НИЖНИЙ.',
      'Для площади под неотрицательной кривой: $S = \\int_a^b y(x)\\,dx$.',
    ],
    solutionSteps: [
      `Первообразная: $F(x) = ${k / 3 === 1 ? '' : k / 3}x^3 + ${c1}x^2$.`,
      `Ньютон–Лейбниц: $F(${b1}) - F(${a1}) = ${F1(b1)} - ${F1(a1)} = ${int1}$.`,
      `Площадь: $S = \\int_{${areaCfg.lo}}^{${areaCfg.hi}} ${areaCfg.coeff}x^2\\,dx = \\left[${areaCfg.coeff / 3 === 1 ? '' : areaCfg.coeff / 3}x^3\\right]_{${areaCfg.lo}}^{${areaCfg.hi}} = ${(areaCfg.coeff / 3) * areaCfg.hi ** 3} - ${(areaCfg.coeff / 3) * areaCfg.lo ** 3} = ${areaCfg.area}$.`,
    ],
    finalAnswer: `Интеграл $= ${int1}$; площадь $S = ${areaCfg.area}$`,
    tip: 'В определённом интеграле константа $+C$ не нужна — она сокращается при вычитании $F(b) - F(a)$.',
  };
}

const GENERATORS: Record<number, () => GeneratedTicketTask> = {
  1: genTicket1,
  2: genTicket2,
  3: genTicket3,
  4: genTicket4,
  5: genTicket5,
  6: genTicket6,
  7: genTicket7,
  8: genTicket8,
  9: genTicket9,
  10: genTicket10,
  11: genTicket11,
  12: genTicket12,
  13: genTicket13,
  14: genTicket14,
  15: genTicket15,
  16: genTicket16,
  17: genTicket17,
  18: genTicket18,
  19: genTicket19,
  20: genTicket20,
  21: genTicket21,
  22: genTicket22,
  23: genTicket23,
  24: genTicket24,
  25: genTicket25,
};

export function generateTaskForTicket(ticketNumber: number): GeneratedTicketTask {
  const fn = GENERATORS[ticketNumber] ?? GENERATORS[1];
  return fn();
}

export function generateRandomTask(moduleId?: string): GeneratedTicketTask {
  const moduleToTickets: Record<string, number[]> = {
    mod1: [1, 2, 3, 4],
    mod2: [5, 6],
    mod3: [1, 2, 3, 4, 5, 6], // linear algebra foundations
    mod4: [7, 8, 9, 10, 11],
    mod5: [12, 13],
    mod6: [14, 15, 16],
    mod7: [17, 18, 19, 20, 21, 22],
    mod8: [23, 24, 25],
  };
  const pool =
    moduleId && moduleId !== 'all' && moduleToTickets[moduleId]
      ? moduleToTickets[moduleId]
      : Object.keys(GENERATORS).map(Number);
  const chosen = pick(pool);
  return generateTaskForTicket(chosen);
}
