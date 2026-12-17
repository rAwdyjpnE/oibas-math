export type LabId = 'basis-vector' | 'venn-sets' | 'analytic-geom' | 'calculus-graph';

export interface LessonExample {
  title: string;
  problem: string; // Supports $...$ and $$...$$ KaTeX
  steps: string[]; // Step-by-step explanation with KaTeX
  answer: string;
}

export interface MicroCheck {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TheoryLesson {
  id: string;
  title: string;
  durationMin: number;
  eli5: string; // "На пальцах с нуля" — plain intuition / analogy
  formal: string; // Rigorous definition / formulas to tell the professor
  formulas: { label: string; latex: string; note?: string }[];
  examTraps: string[]; // Common mistakes / where professors catch students
  example: LessonExample;
  microCheck: MicroCheck;
  labId?: LabId;
  labHint?: string;
}

export type ExerciseType = 'choice' | 'input';

export interface PracticeExercise {
  id: string;
  moduleId: string;
  title: string;
  difficulty: 'base' | 'exam' | 'boss';
  type: ExerciseType;
  prompt: string; // Supports $...$ and $$...$$
  // For 'choice':
  options?: string[];
  correctIndex?: number;
  // For 'input':
  inputPlaceholder?: string;
  acceptedAnswers?: string[]; // Normalized strings or numbers (e.g. ["5", "5.0"])
  numericTolerance?: number;
  hints: string[]; // Progressive hints (1..3)
  solutionSteps: string[];
  finalAnswerDisplay: string;
  sourceTag?: string; // e.g. "Билет №3", "Самостоятельная", "ДЗ"
}

export interface CourseModule {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  color: string; // Tailwind accent key: 'indigo' | 'cyan' | 'violet' | 'emerald' | 'amber' | 'rose' | 'sky' | 'teal'
  ticketNumbers: number[]; // Which exam tickets this module unlocks
  estimatedMinutes: number;
  whyItMatters: string;
  lessons: TheoryLesson[];
  exercises: PracticeExercise[];
}

export interface TicketQuestion2Field {
  label: string;
  placeholder: string;
  acceptedAnswers: string[];
  numericTolerance?: number;
}

export interface ExamTicket {
  number: number; // 1..25
  moduleId: string;
  topicTag: string;
  question1: {
    exactText: string; // Verbatim from PDF
    oralScript: string[]; // Bullet points of what to actually say to pass on 5
    keyFormulas: { label: string; latex: string }[];
    selfCheckItems: string[]; // Checkboxes for self-grading oral theory
  };
  question2: {
    exactText: string; // Verbatim from PDF
    formattedPrompt: string; // Clean KaTeX version of Q2
    fields: TicketQuestion2Field[];
    hints: string[];
    solutionSteps: string[];
    finalAnswer: string;
  };
}

export interface CheatSheetSection {
  id: string;
  moduleId: string;
  title: string;
  badge: string;
  items: {
    name: string;
    latex: string;
    whenToUse: string;
  }[];
}

export interface UserProgress {
  completedLessons: string[];
  solvedExercises: string[];
  masteredTickets: number[];
  ticketScores: Record<number, number>; // 2..5
  theme: 'dark' | 'light';
}
