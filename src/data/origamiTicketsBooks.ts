export interface TicketOrigamiPage {
  pageNum: number; // 1..8 (1 = cover)
  footerLeft: string;
  isCover?: boolean;
  coverTitle?: string;
  coverSubtitle?: string;
  coverRange?: string;
  coverBullets?: string[];
  // For ticket pages (1 ticket per full pocket page!)
  ticketNum?: number;
  headerBadge?: string;
  q1Title?: string;
  q1Points?: string[]; // Compact oral answer
  q1Formula?: string;
  q2Problem?: string; // Exact problem from ticket
  q2Steps?: string[]; // Compact step-by-step solution
  q2Answer?: string; // Highlighted exact answer
  // For bonus reference pages (Book 4 pages 6, 7, 8)
  bonusTitle?: string;
  bonusRows?: { head: string; body: string; formula?: string }[];
}

export interface TicketOrigamiBook {
  id: 'tbook1' | 'tbook2' | 'tbook3' | 'tbook4';
  number: number;
  title: string;
  subtitle: string;
  badge: string;
  pages: TicketOrigamiPage[];
}

export const origamiTicketBooks: TicketOrigamiBook[] = [
  // ===================== КНИЖКА №1: БИЛЕТЫ 1–7 =====================
  {
    id: 'tbook1',
    number: 1,
    title: 'Книжка №1: Билеты 1–7 (полные ответы + решения)',
    subtitle: 'Матрицы, определители, Лаплас, Крамер, Гаусс, Векторы',
    badge: 'Лист 1 из 4 · A4 альбомная',
    pages: [
      {
        pageNum: 1,
        footerLeft: 'Все 25 билетов',
        isCover: true,
        coverTitle: 'ВСЕ БИЛЕТЫ',
        coverSubtitle: 'Книжка №1',
        coverRange: 'Билеты 1 – 7 (с решениями)',
        coverBullets: [
          'Стр. 2: Билет №1 — Матрицы, A·B и B·A',
          'Стр. 3: Билет №2 — Операции, C=2A−B, det(C)',
          'Стр. 4: Билет №3 — Определители 2×2 и 3×3',
          'Стр. 5: Билет №4 — Миноры, Лаплас (2-я стр.)',
          'Стр. 6: Билет №5 — СЛАУ, правило Крамера',
          'Стр. 7: Билет №6 — Метод Гаусса (3×3)',
          'Стр. 8: Билет №7 — Векторы, длина, дел. 1:2',
        ],
      },
      {
        pageNum: 2,
        footerLeft: 'Билет №1',
        ticketNum: 1,
        headerBadge: 'БИЛЕТ №1 · МАТРИЦЫ',
        q1Title: 'Понятие матрицы. Виды матриц.',
        q1Points: [
          'Таблица чисел $m\\times n$ ($i$ — строка, $j$ — столбец).',
          'Виды: квадратная ($m=n$), диагональная, единичная $E$ (на гл. диаг. 1), нулевая, треугольная, транспонированная $A^T$ (строки $\\leftrightarrow$ столбцы).',
        ],
        q1Formula: '(A^T)_{ij}=a_{ji},\\quad AE=EA=A',
        q2Problem: '$A=\\begin{pmatrix}2&1\\\\2&3\\end{pmatrix},\\; B=\\begin{pmatrix}1&4\\\\2&0\\end{pmatrix}$. Найти $AB, BA$, сравнить.',
        q2Steps: [
          '$AB=\\begin{pmatrix}2\\cdot1+1\\cdot2 & 2\\cdot4+1\\cdot0\\\\2\\cdot1+3\\cdot2 & 2\\cdot4+3\\cdot0\\end{pmatrix}=\\begin{pmatrix}4&8\\\\8&8\\end{pmatrix}$',
          '$BA=\\begin{pmatrix}1\\cdot2+4\\cdot2 & 1\\cdot1+4\\cdot3\\\\2\\cdot2+0\\cdot2 & 2\\cdot1+0\\cdot3\\end{pmatrix}=\\begin{pmatrix}10&13\\\\4&2\\end{pmatrix}$',
        ],
        q2Answer: '$AB=\\begin{pmatrix}4&8\\\\8&8\\end{pmatrix},\\; BA=\\begin{pmatrix}10&13\\\\4&2\\end{pmatrix};\\; AB\\neq BA$',
      },
      {
        pageNum: 3,
        footerLeft: 'Билет №2',
        ticketNum: 2,
        headerBadge: 'БИЛЕТ №2 · ОПЕРАЦИИ',
        q1Title: 'Операции над матрицами.',
        q1Points: [
          'Сложение $A\\pm B$: поэлементно, размеры должны совпадать.',
          'На число $\\lambda A$: каждый элемент умножается на $\\lambda$.',
          'Умножение $A_{m\\times k}B_{k\\times n}=C_{m\\times n}$: строка на столбец ($AB\\neq BA$).',
        ],
        q1Formula: 'c_{ij}=\\sum_{r=1}^k a_{ir}b_{rj}',
        q2Problem: '$A=\\begin{pmatrix}3&-1\\\\2&4\\end{pmatrix},\\; B=\\begin{pmatrix}1&2\\\\0&-2\\end{pmatrix}$. Найти $C=2A-B$ и $\\det C$.',
        q2Steps: [
          '$2A=\\begin{pmatrix}6&-2\\\\4&8\\end{pmatrix}$, вычитаем $B$: $C=\\begin{pmatrix}6-1&-2-2\\\\4-0&8-(-2)\\end{pmatrix}=\\begin{pmatrix}5&-4\\\\4&10\\end{pmatrix}$.',
          '$\\det C = 5\\cdot10 - (-4)\\cdot4 = 50 + 16 = 66$.',
        ],
        q2Answer: '$C=\\begin{pmatrix}5&-4\\\\4&10\\end{pmatrix},\\; \\det(C)=66$',
      },
      {
        pageNum: 4,
        footerLeft: 'Билет №3',
        ticketNum: 3,
        headerBadge: 'БИЛЕТ №3 · ОПРЕДЕЛИТЕЛИ',
        q1Title: 'Определители 2-го и 3-го порядка.',
        q1Points: [
          'Число для квадратной матрицы (коэфф. площади/объёма).',
          '2×2: главная диагональ минус побочная ($ad-bc$).',
          '3×3: правило треугольников (3 произведения с «+», 3 с «−»).',
        ],
        q1Formula: '\\Delta_2=ad-bc,\\quad \\det A^T=\\det A',
        q2Problem: 'Вычислить $\\det\\begin{pmatrix}3&1&2\\\\4&0&1\\\\2&5&3\\end{pmatrix}$.',
        q2Steps: [
          'С плюсом: $3\\cdot0\\cdot3 + 1\\cdot1\\cdot2 + 2\\cdot4\\cdot5 = 0+2+40 = 42$.',
          'С минусом: $2\\cdot0\\cdot2 + 3\\cdot1\\cdot5 + 1\\cdot4\\cdot3 = 0+15+12 = 27$.',
          'Разность: $42 - 27 = 15$.',
        ],
        q2Answer: '$\\Delta = 15$',
      },
      {
        pageNum: 5,
        footerLeft: 'Билет №4',
        ticketNum: 4,
        headerBadge: 'БИЛЕТ №4 · ЛАПЛАС',
        q1Title: 'Миноры, дополнения, разложение.',
        q1Points: [
          'Минор $M_{ij}$ — дет. матрицы без $i$-й строки и $j$-го столбца.',
          'Алг. дополнение: $A_{ij}=(-1)^{i+j}M_{ij}$ (знаки 2-й стр.: $-,+,-$).',
          'Теорема Лапласа: $\\det A$ равен сумме произведений элементов строки/столбца на их алг. дополнения.',
        ],
        q1Formula: '\\det A = a_{21}A_{21}+a_{22}A_{22}+a_{23}A_{23}',
        q2Problem: 'Вычислить $\\det\\begin{pmatrix}2&0&5\\\\1&3&2\\\\4&1&6\\end{pmatrix}$ по 2-й строке.',
        q2Steps: [
          '$A_{21}=-\\begin{vmatrix}0&5\\\\1&6\\end{vmatrix}=-(-5)=5$; $A_{22}=+\\begin{vmatrix}2&5\\\\4&6\\end{vmatrix}=12-20=-8$.',
          '$A_{23}=-\\begin{vmatrix}2&0\\\\4&1\\end{vmatrix}=-2$.',
          '$\\Delta = 1\\cdot5 + 3\\cdot(-8) + 2\\cdot(-2) = 5 - 24 - 4 = -23$.',
        ],
        q2Answer: '$\\Delta = -23$ ($A_{21}=5, A_{22}=-8, A_{23}=-2$)',
      },
      {
        pageNum: 6,
        footerLeft: 'Билет №5',
        ticketNum: 5,
        headerBadge: 'БИЛЕТ №5 · КРАМЕР',
        q1Title: 'Неоднородные СЛАУ. Совместность.',
        q1Points: [
          'Неоднородная: $AX=B$ ($B\\neq 0$). Совместная — есть решения (определённая = 1, неопределённая = $\\infty$); несовместная — нет.',
          'Кронекер–Капелли: совместна $\\Leftrightarrow \\operatorname{rk}A=\\operatorname{rk}(A|B)$.',
          'Крамер: при $\\Delta\\neq 0$ единств. решение $x_i=\\Delta_i/\\Delta$.',
        ],
        q1Formula: 'x=\\frac{\\Delta_x}{\\Delta},\\quad y=\\frac{\\Delta_y}{\\Delta}\\;(\\Delta\\neq 0)',
        q2Problem: 'По Крамеру: $3x+2y=12;\\; x-4y=-10$.',
        q2Steps: [
          '$\\Delta=\\begin{vmatrix}3&2\\\\1&-4\\end{vmatrix}=-12-2=-14\\neq 0$.',
          '$\\Delta_x=\\begin{vmatrix}12&2\\\\-10&-4\\end{vmatrix}=-48+20=-28 \\Rightarrow x=\\frac{-28}{-14}=2$.',
          '$\\Delta_y=\\begin{vmatrix}3&12\\\\1&-10\\end{vmatrix}=-30-12=-42 \\Rightarrow y=\\frac{-42}{-14}=3$.',
        ],
        q2Answer: '$x = 2,\\; y = 3$ ($\\Delta=-14$)',
      },
      {
        pageNum: 7,
        footerLeft: 'Билет №6',
        ticketNum: 6,
        headerBadge: 'БИЛЕТ №6 · ГАУСС',
        q1Title: 'Метод Гаусса. Однородные СЛАУ.',
        q1Points: [
          'Прямой ход: элементарными преобр. строк приводим $(A|B)$ к ступенчатому виду. Обратный ход: снизу вверх находим переменные.',
          'Однородная $AX=0$ всегда совместна (есть $X=0$). Ненулевые решения $\\Leftrightarrow \\operatorname{rk}A < n$ (для кв. $\\det A=0$).',
        ],
        q1Formula: '(A\\mid B)\\xrightarrow{\\text{прямой}} \\text{ступеньки} \\xrightarrow{\\text{обратный}} X',
        q2Problem: 'Гауссом: $2x+y-z=5;\\; x-2y+3z=-3;\\; x+y+z=6$.',
        q2Steps: [
          'Меняем $R_1\\leftrightarrow R_3$: $(1,1,1\\mid 6)$. Вычитаем: $R_2\\leftarrow R_2-R_1=(0,-3,2\\mid -9)$; $R_3\\leftarrow R_3-2R_1=(0,-1,-3\\mid -7)$.',
          'Обнуляем $y$: $R_2-3R_3=(0,0,11\\mid 12)\\Rightarrow z=\\frac{12}{11}$.',
          'Из $R_3$: $y=7-3z=7-\\frac{36}{11}=\\frac{41}{11}$; $x=6-y-z=\\frac{13}{11}$.',
        ],
        q2Answer: '$x=\\frac{13}{11},\\; y=\\frac{41}{11},\\; z=\\frac{12}{11}$',
      },
      {
        pageNum: 8,
        footerLeft: 'Конец кн. 1',
        ticketNum: 7,
        headerBadge: 'БИЛЕТ №7 · ВЕКТОРЫ',
        q1Title: 'Действия над векторами в коорд.',
        q1Points: [
          'Сложение/вычитание: покоординатно. На число $\\lambda\\vec{a}=(\\lambda a_x;\\lambda a_y)$.',
          'Координаты: $\\vec{AB}=(x_B-x_A;y_B-y_A)$, длина $|\\vec{a}|=\\sqrt{a_x^2+a_y^2}$.',
          'Скалярное: $\\vec{a}\\cdot\\vec{b}=a_xb_x+a_yb_y$ ($=0\\Leftrightarrow \\perp$).',
        ],
        q1Formula: 'x_M=\\frac{x_A+\\lambda x_B}{1+\\lambda},\\; y_M=\\frac{y_A+\\lambda y_B}{1+\\lambda}',
        q2Problem: '$A(1;-2),\\; B(4;2)$. Найти $\\vec{AB}$, $|\\vec{AB}|$ и точку $M$ ($1:2$).',
        q2Steps: [
          '$\\vec{AB}=(4-1;\\,2-(-2))=(3;\\,4)$; $|\\vec{AB}|=\\sqrt{3^2+4^2}=5$.',
          'Отношение $1:2 \\Rightarrow \\lambda=\\frac{1}{2}$: $x_M=\\frac{1+0.5\\cdot4}{1.5}=\\frac{3}{1.5}=2$.',
          '$y_M=\\frac{-2+0.5\\cdot2}{1.5}=\\frac{-1}{1.5}=-\\frac{2}{3}$.',
        ],
        q2Answer: '$\\vec{AB}=(3;4),\\; |\\vec{AB}|=5,\\; M\\left(2;-\\frac{2}{3}\\right)$',
      },
    ],
  },

  // ===================== КНИЖКА №2: БИЛЕТЫ 8–14 =====================
  {
    id: 'tbook2',
    number: 2,
    title: 'Книжка №2: Билеты 8–14 (полные ответы + решения)',
    subtitle: 'Геометрия на плоскости, кривые 2-го порядка, множества, предел посл.',
    badge: 'Лист 2 из 4 · A4 альбомная',
    pages: [
      {
        pageNum: 1,
        footerLeft: 'Все 25 билетов',
        isCover: true,
        coverTitle: 'ВСЕ БИЛЕТЫ',
        coverSubtitle: 'Книжка №2',
        coverRange: 'Билеты 8 – 14 (с решениями)',
        coverBullets: [
          'Стр. 2: Билет №8 — Расстояние и середина',
          'Стр. 3: Билет №9 — Прямая, || и ⊥',
          'Стр. 4: Билет №10 — Угол и расстояние до прямой',
          'Стр. 5: Билет №11 — Эллипс, гипербола, окр.',
          'Стр. 6: Билет №12 — Понятие множества',
          'Стр. 7: Билет №13 — Операции и Эйлер–Венн',
          'Стр. 8: Билет №14 — Предел последовательности',
        ],
      },
      {
        pageNum: 2,
        footerLeft: 'Билет №8',
        ticketNum: 8,
        headerBadge: 'БИЛЕТ №8 · ОТРЕЗОК',
        q1Title: 'Расстояние и деление отрезка.',
        q1Points: [
          'Расстояние между точками выводится из теоремы Пифагора.',
          'Деление в отношении $\\lambda=AM/MB$: $x_M=(x_A+\\lambda x_B)/(1+\\lambda)$.',
          'Середина отрезка — частный случай при $\\lambda=1$ (среднее арифм.).',
        ],
        q1Formula: '|AB|=\\sqrt{(x_B-x_A)^2+(y_B-y_A)^2},\\; C\\left(\\frac{x_A+x_B}{2};\\frac{y_A+y_B}{2}\\right)',
        q2Problem: '$A(-3;5),\\; B(2;-7)$. Найти $|AB|$ и середину отрезка $AB$.',
        q2Steps: [
          '$|AB|=\\sqrt{(2-(-3))^2+(-7-5)^2}=\\sqrt{5^2+(-12)^2}=\\sqrt{25+144}=\\sqrt{169}=13$.',
          'Середина: $x_C=\\frac{-3+2}{2}=-0.5$, $y_C=\\frac{5+(-7)}{2}=-1$.',
        ],
        q2Answer: '$|AB| = 13,\\; C(-0.5;\\, -1)$',
      },
      {
        pageNum: 3,
        footerLeft: 'Билет №9',
        ticketNum: 9,
        headerBadge: 'БИЛЕТ №9 · ПРЯМАЯ',
        q1Title: 'Уравнение прямой. Условия || и ⊥.',
        q1Points: [
          'Виды: общее $Ax+By+C=0$ (нормаль $\\vec{n}=(A;B)$), с угловым коэф. $y=kx+b$, через точку $y-y_0=k(x-x_0)$.',
          'Параллельность: $k_1=k_2$. Перпендикулярность: $k_1\\cdot k_2=-1$.',
        ],
        q1Formula: 'y-y_0=k(x-x_0),\\quad \\parallel: k_1=k_2,\\; \\perp: k_2=-\\frac{1}{k_1}',
        q2Problem: 'Через $M(2;-1)$ составить прямые $\\parallel$ и $\\perp$ прямой $3x-y+4=0$.',
        q2Steps: [
          'Выразим $y$: $y=3x+4 \\Rightarrow k_1=3$.',
          'Паралл. ($k=3$): $y-(-1)=3(x-2)\\Rightarrow y=3x-7$ (или $3x-y-7=0$).',
          'Перпенд. ($k=-\\frac{1}{3}$): $y+1=-\\frac{1}{3}(x-2)\\Rightarrow x+3y+1=0$.',
        ],
        q2Answer: '$\\parallel:\\; y=3x-7$; $\\perp:\\; x+3y+1=0$',
      },
      {
        pageNum: 4,
        footerLeft: 'Билет №10',
        ticketNum: 10,
        headerBadge: 'БИЛЕТ №10 · УГОЛ И d',
        q1Title: 'Угол между прямыми и расстояние.',
        q1Points: [
          'Острый угол между $y=k_1x+b_1$ и $y=k_2x+b_2$ через тангенс (с модулем!).',
          'Расстояние от точки $P(x_0;y_0)$ до $Ax+By+C=0$: подставляем точку в уравнение (в модуле) и делим на длину нормали $\\sqrt{A^2+B^2}$.',
        ],
        q1Formula: '\\operatorname{tg}\\varphi=\\left|\\frac{k_2-k_1}{1+k_1k_2}\\right|,\\quad d=\\frac{|Ax_0+By_0+C|}{\\sqrt{A^2+B^2}}',
        q2Problem: 'Угол между $y=2x+1$ и $y=-x+3$; $d$ от $P(4;3)$ до $2x+y-5=0$.',
        q2Steps: [
          '$k_1=2,\\; k_2=-1$: $\\operatorname{tg}\\varphi=\\left|\\frac{-1-2}{1+2(-1)}\\right|=\\left|\\frac{-3}{-1}\\right|=3\\Rightarrow \\varphi=\\operatorname{arctg}3\\approx 71.57^\\circ$.',
          '$d=\\frac{|2\\cdot4+1\\cdot3-5|}{\\sqrt{2^2+1^2}}=\\frac{|8+3-5|}{\\sqrt{5}}=\\frac{6}{\\sqrt{5}}\\approx 2.68$.',
        ],
        q2Answer: '$\\varphi=\\operatorname{arctg}3\\approx 71.57^\\circ;\\; d=\\frac{6}{\\sqrt{5}}\\approx 2.68$',
      },
      {
        pageNum: 5,
        footerLeft: 'Билет №11',
        ticketNum: 11,
        headerBadge: 'БИЛЕТ №11 · КРИВЫЕ',
        q1Title: 'Окружность, эллипс, гипербола, парабола.',
        q1Points: [
          'Окр.: $(x-x_0)^2+(y-y_0)^2=R^2$ (равн. расст. $R$ до центра).',
          'Эллипс: $\\frac{x^2}{a^2}+\\frac{y^2}{b^2}=1$ (сумма расст. до фокусов $=2a$).',
          'Гипербола: $\\frac{x^2}{a^2}-\\frac{y^2}{b^2}=1$ (разность $=2a$). Парабола: $y^2=2px$.',
        ],
        q1Formula: '\\text{«+» равн.}=\\text{окр.},\\;\\text{«+» разн.}=\\text{элл.},\\;\\text{«−»}=\\text{гип.}',
        q2Problem: 'Тип и параметры: а) $\\frac{x^2}{9}+\\frac{y^2}{16}=1$; б) $x^2-4y^2=36$; в) $(x-1)^2+(y+2)^2=25$.',
        q2Steps: [
          'а) Знак «+», $a^2=9, b^2=16 \\Rightarrow$ эллипс, центр $(0;0)$, $a=3, b=4$.',
          'б) Делим на 36: $\\frac{x^2}{36}-\\frac{y^2}{9}=1 \\Rightarrow$ гипербола, $(0;0)$, $a=6, b=3$.',
          'в) $(x-1)^2+(y-(-2))^2=5^2 \\Rightarrow$ окружность, центр $(1;-2)$, $R=5$.',
        ],
        q2Answer: 'а) элл. $(0;0), a=3,b=4$; б) гип. $(0;0), a=6,b=3$; в) окр. $(1;-2), R=5$',
      },
      {
        pageNum: 6,
        footerLeft: 'Билет №12',
        ticketNum: 12,
        headerBadge: 'БИЛЕТ №12 · МНОЖЕСТВА',
        q1Title: 'Понятие, виды, способы задания.',
        q1Points: [
          'Множество — совокупность элементов ($a\\in A$, $A\\subseteq B$).',
          'Виды: конечные, бесконечные, пустое $\\emptyset$, числовые $\\mathbb{N},\\mathbb{Z},\\mathbb{Q},\\mathbb{R}$.',
          'Задание: перечислением $\\{1,2,3\\}$ или свойством $\\{x\\mid x>0\\}$.',
        ],
        q1Formula: '1\\in\\{1,2\\},\\quad \\{1\\}\\subseteq\\{1,2\\},\\quad \\emptyset\\subseteq A',
        q2Problem: '$A=\\{1,2,3,4,5\\},\\; B=\\{2,4,6,8\\}$. Найти $A\\cup B,\\; A\\cap B,\\; A\\setminus B$.',
        q2Steps: [
          '$A\\cup B$ (все элементы без повторов): $\\{1,2,3,4,5,6,8\\}$.',
          '$A\\cap B$ (только общие): $\\{2,4\\}$.',
          '$A\\setminus B$ (из $A$ убираем общие $2,4$): $\\{1,3,5\\}$.',
        ],
        q2Answer: '$A\\cup B=\\{1,2,3,4,5,6,8\\},\\; A\\cap B=\\{2,4\\},\\; A\\setminus B=\\{1,3,5\\}$',
      },
      {
        pageNum: 7,
        footerLeft: 'Билет №13',
        ticketNum: 13,
        headerBadge: 'БИЛЕТ №13 · ОПЕРАЦИИ',
        q1Title: 'Операции над множествами.',
        q1Points: [
          'Объединение $A\\cup B$ («ИЛИ»), пересечение $A\\cap B$ («И»).',
          'Разность $A\\setminus B$ (в $A$, но не в $B$; $A\\setminus B\\neq B\\setminus A$).',
          'Диаграмма Эйлера–Венна: 2 круга; в центре $A\\cap B$, слева $A\\setminus B$, справа $B\\setminus A$.',
        ],
        q1Formula: '|A\\cup B|=|A|+|B|-|A\\cap B|',
        q2Problem: '$A=\\{-2,-1,0,1,2\\},\\; B=\\{0,1,2,3\\}$. Найти $A\\cup B, A\\cap B, A\\setminus B, B\\setminus A$ + Венн.',
        q2Steps: [
          'Центр ($A\\cap B$): $\\{0,1,2\\}$. Левый край ($A\\setminus B$): $\\{-2,-1\\}$.',
          'Правый край ($B\\setminus A$): $\\{3\\}$. Вместе ($A\\cup B$): $\\{-2,-1,0,1,2,3\\}$.',
          'Нарисуй 2 пересек. круга: слева $-2,-1$; в центре $0,1,2$; справа $3$.',
        ],
        q2Answer: '$\\cup=\\{-2,-1,0,1,2,3\\},\\;\\cap=\\{0,1,2\\},\\; A\\setminus B=\\{-2,-1\\},\\; B\\setminus A=\\{3\\}$',
      },
      {
        pageNum: 8,
        footerLeft: 'Конец кн. 2',
        ticketNum: 14,
        headerBadge: 'БИЛЕТ №14 · ПРЕДЕЛ aₙ',
        q1Title: 'Предел числовой послед. Геом. смысл.',
        q1Points: [
          '$a=\\lim_{n\\to\\infty}a_n$, если $\\forall\\varepsilon>0\\;\\exists N:\\;\\forall n>N\\;|a_n-a|<\\varepsilon$.',
          'Геом. смысл: в любую $\\varepsilon$-окрестность $(a-\\varepsilon;a+\\varepsilon)$ попадают ВСЕ члены последовательности, кроме конечного числа первых.',
        ],
        q1Formula: '|a_n-a|<\\varepsilon \\iff a_n\\in(a-\\varepsilon;\\,a+\\varepsilon)',
        q2Problem: 'Вычислить $\\lim_{n\\to\\infty}\\frac{3n+1}{n+2}$.',
        q2Steps: [
          'Неопределённость $[\\infty/\\infty]$. Делим числитель и знаменатель на $n$:',
          '$\\lim_{n\\to\\infty}\\frac{3+1/n}{1+2/n} = \\frac{3+0}{1+0} = 3$ (так как $1/n\\to 0,\\; 2/n\\to 0$).',
        ],
        q2Answer: '$\\lim_{n\\to\\infty} a_n = 3$',
      },
    ],
  },

  // ===================== КНИЖКА №3: БИЛЕТЫ 15–21 =====================
  {
    id: 'tbook3',
    number: 3,
    title: 'Книжка №3: Билеты 15–21 (полные ответы + решения)',
    subtitle: 'Пределы функций, разрывы, производные, дифференциал, экстремумы',
    badge: 'Лист 3 из 4 · A4 альбомная',
    pages: [
      {
        pageNum: 1,
        footerLeft: 'Все 25 билетов',
        isCover: true,
        coverTitle: 'ВСЕ БИЛЕТЫ',
        coverSubtitle: 'Книжка №3',
        coverRange: 'Билеты 15 – 21 (с решениями)',
        coverBullets: [
          'Стр. 2: Билет №15 — Предел функции (0/0, ∞/∞)',
          'Стр. 3: Билет №16 — Непрерывность и разрывы',
          'Стр. 4: Билет №17 — Производная и смысл',
          'Стр. 5: Билет №18 — Правила и сложная ф-ция',
          'Стр. 6: Билет №19 — f\'\'(x) и дифференциал √4.1',
          'Стр. 7: Билет №20 — Монотонность и экстремумы',
          'Стр. 8: Билет №21 — Max/min на отрезке [0; 4]',
        ],
      },
      {
        pageNum: 2,
        footerLeft: 'Билет №15',
        ticketNum: 15,
        headerBadge: 'БИЛЕТ №15 · ПРЕДЕЛ f(x)',
        q1Title: 'Предел в точке, односторонние, на ∞.',
        q1Points: [
          'Предел в $x_0$ — значение $A$, к которому стремится $f(x)$ при $x\\to x_0$.',
          'Существует $\\Leftrightarrow$ конечны и равны односторонние: $\\lim_{x\\to x_0-0}f=\\lim_{x\\to x_0+0}f$.',
          'На $\\infty$: делим на старшую степень $x$.',
        ],
        q1Formula: '[0/0]\\to\\text{сократить }(x-x_0);\\quad [\\infty/\\infty]\\to\\text{делить на }x^k',
        q2Problem: 'а) $\\lim_{x\\to2}\\frac{x^2-4}{x-2}$; б) $\\lim_{x\\to\\infty}\\frac{2x^3-x}{5x^3+1}$.',
        q2Steps: [
          'а) $[0/0]$: $\\lim_{x\\to2}\\frac{(x-2)(x+2)}{x-2}=\\lim_{x\\to2}(x+2)=2+2=4$.',
          'б) $[\\infty/\\infty]$: делим на $x^3$: $\\lim_{x\\to\\infty}\\frac{2-1/x^2}{5+1/x^3}=\\frac{2}{5}=0.4$.',
        ],
        q2Answer: 'а) $4$; б) $\\frac{2}{5} = 0.4$',
      },
      {
        pageNum: 3,
        footerLeft: 'Билет №16',
        ticketNum: 16,
        headerBadge: 'БИЛЕТ №16 · РАЗРЫВЫ',
        q1Title: 'Непрерывность. Типы точек разрыва.',
        q1Points: [
          'Непрерывна в $x_0$: определена, есть конечный предел и $\\lim_{x\\to x_0}f(x)=f(x_0)$.',
          'Устранимый (1-го рода): конеч. пределы равны, но $f(x_0)$ не опр. / не равна.',
          'Скачок (1-го рода): $f(x_0-0)\\neq f(x_0+0)$ конечны. 2-го рода: хоть один $=\\pm\\infty$.',
        ],
        q1Formula: 'f(x)=\\frac{x+3}{(x-3)(x+3)}=\\frac{1}{x-3}\\;(x\\neq-3)',
        q2Problem: 'Исследовать $f(x)=\\frac{x+3}{x^2-9}$: найти точки разрыва и их тип.',
        q2Steps: [
          'Знаменатель $=0$ при $x=-3$ и $x=3$ ($D(f)=\\mathbb{R}\\setminus\\{-3,3\\}$).',
          '$x=-3$: $\\lim_{x\\to-3}\\frac{1}{x-3}=-\\frac{1}{6}$ (конечный) $\\Rightarrow$ **устранимый разрыв**.',
          '$x=3$: $\\lim_{x\\to3-0}=-\\infty,\\; \\lim_{x\\to3+0}=+\\infty \\Rightarrow$ **разрыв 2-го рода**.',
        ],
        q2Answer: '$x=-3$ — устранимый ($\\lim=-\\frac{1}{6}$); $x=3$ — 2-го рода',
      },
      {
        pageNum: 4,
        footerLeft: 'Билет №17',
        ticketNum: 17,
        headerBadge: 'БИЛЕТ №17 · ПРОИЗВОДНАЯ',
        q1Title: 'Определение, геом. и мех. смысл.',
        q1Points: [
          'Предел отношения приращения функции к приращению аргумента при $\\Delta x\\to 0$.',
          'Геом. смысл: $f\'(x_0)=k=\\operatorname{tg}\\alpha$ — угловой коэф. касательной.',
          'Мех. смысл: $v(t)=s\'(t)$ — мгновенная скорость.',
        ],
        q1Formula: 'f\'(x)=\\lim_{\\Delta x\\to0}\\frac{f(x+\\Delta x)-f(x)}{\\Delta x}=k=\\operatorname{tg}\\alpha',
        q2Problem: '$f(x)=x^5-4x^3+2x$. Найти $f\'(x)$, $f\'(1)$ и пояснить геом. смысл.',
        q2Steps: [
          '$f\'(x)=5x^4-4\\cdot3x^2+2 = 5x^4-12x^2+2$.',
          '$f\'(1)=5\\cdot1-12\\cdot1+2 = -5$.',
          'Геом. смысл: касательная в $x=1$ имеет наклон $k=\\operatorname{tg}\\alpha=-5<0$ (тупой угол, график идёт вниз).',
        ],
        q2Answer: '$f\'(x)=5x^4-12x^2+2,\\; f\'(1)=-5$ (касат. вниз, тупой угол)',
      },
      {
        pageNum: 5,
        footerLeft: 'Билет №18',
        ticketNum: 18,
        headerBadge: 'БИЛЕТ №18 · ПРАВИЛА',
        q1Title: 'Правила и сложная функция.',
        q1Points: [
          '$(u\\pm v)\'=u\'\\pm v\'$, $(cu)\'=cu\'$, $(uv)\'=u\'v+uv\'$, $(u/v)\'=\\frac{u\'v-uv\'}{v^2}$.',
          'Сложная (цепное правило): $(f(g(x)))\'=f\'(g(x))\\cdot g\'(x)$.',
        ],
        q1Formula: '(x^n)\'=nx^{n-1},\\;(\\sin x)\'=\\cos x,\\;(\\cos x)\'=-\\sin x',
        q2Problem: 'а) $(2x-3)^6$; б) $x^2\\sin x$; в) $\\frac{3x+1}{x-2}$.',
        q2Steps: [
          'а) Сложная: $6(2x-3)^5\\cdot(2x-3)\' = 6(2x-3)^5\\cdot2 = 12(2x-3)^5$.',
          'б) Произвед.: $(x^2)\'\\sin x+x^2(\\sin x)\' = 2x\\sin x + x^2\\cos x$.',
          'в) Частное: $\\frac{3(x-2)-(3x+1)\\cdot1}{(x-2)^2}=\\frac{3x-6-3x-1}{(x-2)^2}=\\frac{-7}{(x-2)^2}$.',
        ],
        q2Answer: 'а) $12(2x-3)^5$; б) $2x\\sin x+x^2\\cos x$; в) $-\\frac{7}{(x-2)^2}$',
      },
      {
        pageNum: 6,
        footerLeft: 'Билет №19',
        ticketNum: 19,
        headerBadge: 'БИЛЕТ №19 · ДИФФЕРЕНЦИАЛ',
        q1Title: 'Высшие производные. Дифференциал.',
        q1Points: [
          '$f\'\'(x)=(f\'(x))\'$ (ускорение, выпуклость).',
          'Дифференциал $dy=f\'(x_0)\\Delta x$ — приращение ординаты касательной.',
          'Приближ. формула: $f(x_0+\\Delta x)\\approx f(x_0)+f\'(x_0)\\Delta x$.',
        ],
        q1Formula: 'dy=f\'(x)\\,dx,\\quad \\sqrt{x_0+\\Delta x}\\approx\\sqrt{x_0}+\\frac{\\Delta x}{2\\sqrt{x_0}}',
        q2Problem: 'Найти $f\'\'(x)$ для $x^4-2x^2+x$; вычислить $\\sqrt{4.1}$ через дифференциал.',
        q2Steps: [
          '$f\'(x)=4x^3-4x+1 \\Rightarrow f\'\'(x)=12x^2-4$.',
          'Для $\\sqrt{4.1}$: $g(x)=\\sqrt{x},\\; x_0=4,\\; \\Delta x=0.1$.',
          '$g(4)=2,\\; g\'(4)=\\frac{1}{2\\sqrt{4}}=0.25 \\Rightarrow \\sqrt{4.1}\\approx 2+0.25\\cdot0.1=2.025$.',
        ],
        q2Answer: '$f\'\'(x)=12x^2-4;\\; \\sqrt{4.1}\\approx 2.025$',
      },
      {
        pageNum: 7,
        footerLeft: 'Билет №20',
        ticketNum: 20,
        headerBadge: 'БИЛЕТ №20 · ЭКСТРЕМУМЫ',
        q1Title: 'Возрастание/убывание. Экстремум.',
        q1Points: [
          '$f\'(x)>0\\Rightarrow$ возрастает; $f\'(x)<0\\Rightarrow$ убывает.',
          'Экстремум в $x_0$: $f\'(x_0)=0$ (или $\\nexists$) И смена знака $f\'$: $+\\to-$ (max), $-\\to+$ (min).',
        ],
        q1Formula: '+\\to-\\;(\\max),\\qquad -\\to+\\;(\\min)',
        q2Problem: 'Монотонность и экстремумы $f(x)=x^3-3x^2-9x+5$.',
        q2Steps: [
          '$f\'(x)=3x^2-6x-9=3(x-3)(x+1)=0 \\Rightarrow x=-1,\\; x=3$.',
          'Знаки $f\'$: $(-\\infty;-1)$ «+», $(-1;3)$ «−», $(3;+\\infty)$ «+».',
          '$x_{\\max}=-1:\\; f(-1)=-1-3+9+5=10$. $x_{\\min}=3:\\; f(3)=27-27-27+5=-22$.',
        ],
        q2Answer: '$\\nearrow(-\\infty;-1],[3;+\\infty)$, $\\searrow[-1;3]$; $f_{\\max}(-1)=10,\\; f_{\\min}(3)=-22$',
      },
      {
        pageNum: 8,
        footerLeft: 'Конец кн. 3',
        ticketNum: 21,
        headerBadge: 'БИЛЕТ №21 · MAX/MIN [a;b]',
        q1Title: 'Наиб./наим. на отрезке. Выпуклость.',
        q1Points: [
          'На $[a;b]$ находим $f\'(x)=0$, берём корни ИЗ $[a;b]$ + концы $a,b$, подставляем в $f(x)$ и сравниваем.',
          'Выпуклость: $f\'\'>0$ — вниз ($\\cup$), $f\'\'<0$ — вверх ($\\cap$); $f\'\'=0$ — перегиб.',
        ],
        q1Formula: '\\max/\\min_{[a;b]} = \\text{сравнить } f(a),\\; f(b),\\; f(x_{\\text{крит}})',
        q2Problem: 'Наиб. и наим. значения $f(x)=x^3-6x^2+9x$ на $[0;4]$.',
        q2Steps: [
          '$f\'(x)=3x^2-12x+9=3(x-1)(x-3)=0 \\Rightarrow x=1,\\; 3\\in[0;4]$.',
          'Считаем в 4 точках: $f(0)=0$; $f(1)=1-6+9=4$; $f(3)=27-54+27=0$; $f(4)=64-96+36=4$.',
        ],
        q2Answer: '$\\max = 4$ (при $x=1,4$); $\\min = 0$ (при $x=0,3$)',
      },
    ],
  },

  // ===================== КНИЖКА №4: БИЛЕТЫ 22–25 + БАЗИС + СВЕРКА 25 ОТВЕТОВ =====================
  {
    id: 'tbook4',
    number: 4,
    title: 'Книжка №4: Билеты 22–25 + Базис + Сверка всех 25 ответов',
    subtitle: 'График x³−3x, интегралы, площадь + бонус-страницы по базису и таблицам',
    badge: 'Лист 4 из 4 · A4 альбомная',
    pages: [
      {
        pageNum: 1,
        footerLeft: 'Все 25 билетов',
        isCover: true,
        coverTitle: 'ВСЕ БИЛЕТЫ',
        coverSubtitle: 'Книжка №4',
        coverRange: 'Билеты 22–25 + Сверка 1–25',
        coverBullets: [
          'Стр. 2: Билет №22 — Исследование f(x)=x³−3x',
          'Стр. 3: Билет №23 — Первообразная и интеграл',
          'Стр. 4: Билет №24 — Замена переменной',
          'Стр. 5: Билет №25 — Опред. интеграл и площадь',
          'Стр. 6: Бонус — Базис, пространство, матрица T',
          'Стр. 7: Бонус — Таблицы производных/интегралов',
          'Стр. 8: СУПЕР-СВЕРКА — все 25 ответов на 1 стр.',
        ],
      },
      {
        pageNum: 2,
        footerLeft: 'Билет №22',
        ticketNum: 22,
        headerBadge: 'БИЛЕТ №22 · ГРАФИК',
        q1Title: 'Исследование функций с произв.',
        q1Points: [
          'Схема: 1) $D(f)$; 2) чётность; 3) нули; 4) $f\'=0$ (монотонность, max/min); 5) $f\'\'=0$ (выпуклость, перегиб); 6) эскиз графика.',
        ],
        q1Formula: 'f(x)=x^3-3x:\\;\\text{нечётная, }D(f)=\\mathbb{R}',
        q2Problem: 'Исследовать $f(x)=x^3-3x$ и построить график.',
        q2Steps: [
          'Нули: $x(x^2-3)=0 \\Rightarrow x=0,\\; \\pm\\sqrt{3}\\approx\\pm1.73$.',
          '$f\'(x)=3x^2-3=3(x-1)(x+1)=0 \\Rightarrow \\nearrow(-\\infty;-1],[1;+\\infty);\\; \\searrow[-1;1]$.',
          '$x_{\\max}=-1\\;(y=2)$; $x_{\\min}=1\\;(y=-2)$; $f\'\'=6x=0\\Rightarrow$ перегиб $(0;0)$.',
        ],
        q2Answer: 'Нули $0,\\pm\\sqrt{3}$; max $(-1;2)$, min $(1;-2)$, перегиб $(0;0)$',
      },
      {
        pageNum: 3,
        footerLeft: 'Билет №23',
        ticketNum: 23,
        headerBadge: 'БИЛЕТ №23 · ИНТЕГРАЛ',
        q1Title: 'Первообразная, неопр. инт., свойства.',
        q1Points: [
          '$F(x)$ — первообразная, если $F\'(x)=f(x)$. Неопред. интеграл: $\\int f(x)dx=F(x)+C$.',
          'Свойства: $(\\int f\\,dx)\'=f$; линейность ($\\int(af+bg)=a\\int f+b\\int g$).',
        ],
        q1Formula: '\\int x^n\\,dx=\\frac{x^{n+1}}{n+1}+C\\;(n\\neq -1)',
        q2Problem: 'Вычислить $\\int(6x^2-4x+3)\\,dx$ и проверить дифференцированием.',
        q2Steps: [
          '$6\\cdot\\frac{x^3}{3}-4\\cdot\\frac{x^2}{2}+3x+C = 2x^3-2x^2+3x+C$.',
          'Проверка: $(2x^3-2x^2+3x+C)\' = 6x^2-4x+3$ — совпало!',
        ],
        q2Answer: '$2x^3 - 2x^2 + 3x + C$',
      },
      {
        pageNum: 4,
        footerLeft: 'Билет №24',
        ticketNum: 24,
        headerBadge: 'БИЛЕТ №24 · ЗАМЕНА',
        q1Title: 'Метод замены переменной.',
        q1Points: [
          'Вводим $t=g(x)$, выражаем $dt=g\'(x)dx$, подставляем в интеграл, интегрируем по $t$ и делаем обратную замену.',
          'Для линейного аргумента $(kx+b)^n$: делим на $k(n+1)$.',
        ],
        q1Formula: '\\int f(g(x))g\'(x)\\,dx = \\int f(t)\\,dt',
        q2Problem: 'а) $\\int(3x+2)^5\\,dx$; б) $\\int x(x^2+1)^3\\,dx$.',
        q2Steps: [
          'а) $t=3x+2,\\; dx=\\frac{dt}{3}$: $\\frac{1}{3}\\int t^5dt=\\frac{t^6}{18}+C=\\frac{(3x+2)^6}{18}+C$.',
          'б) $t=x^2+1,\\; xdx=\\frac{dt}{2}$: $\\frac{1}{2}\\int t^3dt=\\frac{t^4}{8}+C=\\frac{(x^2+1)^4}{8}+C$.',
        ],
        q2Answer: 'а) $\\frac{(3x+2)^6}{18}+C$; б) $\\frac{(x^2+1)^4}{8}+C$',
      },
      {
        pageNum: 5,
        footerLeft: 'Билет №25',
        ticketNum: 25,
        headerBadge: 'БИЛЕТ №25 · ПЛОЩАДЬ',
        q1Title: 'Таблица интегралов. Ньютон–Лейбниц.',
        q1Points: [
          'Непосредственное интегрирование — сведение к табличным через линейность и раскрытие скобок.',
          'Определённый интеграл $=F(b)-F(a)$; для $f(x)\\ge 0$ равен площади под графиком.',
        ],
        q1Formula: '\\int_a^b f(x)\\,dx=F(b)-F(a),\\quad S=\\int_a^b y\\,dx',
        q2Problem: 'Вычислить $\\int_1^3(2x+3)^2dx$ и площадь под $y=x^2$ на $[1;3]$.',
        q2Steps: [
          '$\\int_1^3(2x+3)^2dx=\\left[\\frac{(2x+3)^3}{6}\\right]_1^3=\\frac{9^3-5^3}{6}=\\frac{729-125}{6}=\\frac{604}{6}=\\frac{302}{3}$.',
          'Площадь: $S=\\int_1^3 x^2dx=\\left[\\frac{x^3}{3}\\right]_1^3=\\frac{27}{3}-\\frac{1}{3}=\\frac{26}{3}\\approx 8.67$.',
        ],
        q2Answer: 'Инт. $=\\frac{302}{3}\\approx 100.67$; $S=\\frac{26}{3}\\approx 8.67$',
      },
      {
        pageNum: 6,
        footerLeft: 'Бонус · Линал',
        bonusTitle: 'БАЗИС, ПРОСТРАНСТВО И РАНГ',
        bonusRows: [
          {
            head: 'Векторное пространство',
            body: 'Множество с операциями сложения и умножения на число (8 аксиом: $\\mathbb{R}^2, \\mathbb{R}^3, \\mathbb{R}^n$).',
          },
          {
            head: 'Линейная независимость (ЛНЗ)',
            body: '$\\alpha_1v_1+\\dots+\\alpha_kv_k=0$ только при всех $\\alpha_i=0$. Для $n$ векторов в $\\mathbb{R}^n$: ЛНЗ $\\Leftrightarrow \\det\\neq 0$.',
          },
          {
            head: 'Базис и размерность',
            body: 'Максимальная ЛНЗ система (любой вектор однозначно раскладывается). $\\dim\\mathbb{R}^n=n$.',
            formula: '\\vec{x}=x_1\\vec{e}_1+\\dots+x_n\\vec{e}_n',
          },
          {
            head: 'Матрица перехода T',
            body: 'В СТОЛБЦЫ $T$ пишем координаты НОВЫХ базисных векторов в СТАРОМ базисе.',
            formula: 'X=TX\',\\; X\'=T^{-1}X,\\; T=E_{\\text{ст}}^{-1}E_{\\text{нов}}',
          },
          {
            head: 'Ранг и ФСР',
            body: 'Ранг $= $ число ненулевых строк Гаусса. Размерность ФСР однородной СЛАУ: $n-\\operatorname{rk}(A)$.',
          },
        ],
      },
      {
        pageNum: 7,
        footerLeft: 'Бонус · Таблицы',
        bonusTitle: 'ТАБЛИЦЫ: ПРОИЗВОДНЫЕ И ИНТЕГРАЛЫ',
        bonusRows: [
          {
            head: 'Степенная и корни',
            body: '$(x^n)\'=nx^{n-1},\\;(\\sqrt{x})\'=\\frac{1}{2\\sqrt{x}},\\;(1/x)\'=-\\frac{1}{x^2}$',
            formula: '\\int x^n\\,dx=\\frac{x^{n+1}}{n+1}+C\\;(n\\neq-1)',
          },
          {
            head: 'Экспонента и логарифм',
            body: '$(e^x)\'=e^x,\\;(a^x)\'=a^x\\ln a,\\;(\\ln x)\'=\\frac{1}{x}$',
            formula: '\\int e^x\\,dx=e^x+C,\\quad \\int\\frac{dx}{x}=\\ln|x|+C',
          },
          {
            head: 'Тригонометрия',
            body: '$(\\sin x)\'=\\cos x,\\;(\\cos x)\'=-\\sin x,\\;(\\operatorname{tg}x)\'=\\frac{1}{\\cos^2x}$',
            formula: '\\int\\sin x\\,dx=-\\cos x+C,\\;\\int\\cos x\\,dx=\\sin x+C',
          },
          {
            head: 'Правила и замена',
            body: '$(uv)\'=u\'v+uv\',\\;(u/v)\'=\\frac{u\'v-uv\'}{v^2},\\;(f(g))\'=f\'(g)g\'$',
            formula: '\\int(kx+b)^n\\,dx=\\frac{(kx+b)^{n+1}}{k(n+1)}+C',
          },
        ],
      },
      {
        pageNum: 8,
        footerLeft: 'Удачи на зачёте!',
        bonusTitle: 'СВЕРКА ВСЕХ 25 ОТВЕТОВ',
        bonusRows: [
          { head: 'Б1–Б4', body: '1) $AB\\neq BA$; 2) $\\det C=66$; 3) $\\Delta=15$; 4) $\\Delta=-23$.' },
          { head: 'Б5–Б8', body: '5) $x=2,y=3$; 6) $(\\frac{13}{11},\\frac{41}{11},\\frac{12}{11})$; 7) $(3;4),5,M(2;-\\frac{2}{3})$; 8) $13,(-0.5;-1)$.' },
          { head: 'Б9–Б11', body: '9) $y=3x-7;\\; x+3y+1=0$; 10) $\\operatorname{arctg}3;\\;\\frac{6}{\\sqrt{5}}$; 11) элл $(3,4)$, гип $(6,3)$, окр $(1;-2),R=5$.' },
          { head: 'Б12–Б15', body: '12) $\\cap=\\{2,4\\},\\setminus=\\{1,3,5\\}$; 13) $A\\setminus B=\\{-2,-1\\},B\\setminus A=\\{3\\}$; 14) $3$; 15) $4;\\; 0.4$.' },
          { head: 'Б16–Б19', body: '16) $-3$ устр., $3$ 2-род; 17) $f\'(1)=-5$; 18) $12(2x-3)^5;\\;2x\\sin x+x^2\\cos x;\\;-\\frac{7}{(x-2)^2}$; 19) $12x^2-4;\\;2.025$.' },
          { head: 'Б20–Б22', body: '20) $f_{\\max}(-1)=10,f_{\\min}(3)=-22$; 21) $\\max=4,\\min=0$; 22) max $(-1;2)$, min $(1;-2)$, перегиб $(0;0)$.' },
          { head: 'Б23–Б25', body: '23) $2x^3-2x^2+3x+C$; 24) $\\frac{(3x+2)^6}{18}+C;\\;\\frac{(x^2+1)^4}{8}+C$; 25) $\\frac{302}{3};\\;S=\\frac{26}{3}$.' },
        ],
      },
    ],
  },
];
