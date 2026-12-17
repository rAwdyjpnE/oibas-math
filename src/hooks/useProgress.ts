import { useState, useEffect, useCallback } from 'react';
import type { UserProgress } from '../types/course';

const STORAGE_KEY = 'oibas_math_trainer_v2';

const DEFAULT_PROGRESS: UserProgress = {
  completedLessons: [],
  solvedExercises: [],
  masteredTickets: [],
  ticketScores: {},
  theme: 'light',
};

export function useProgress() {
  const [progress, setProgress] = useState<UserProgress>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_PROGRESS;
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_PROGRESS,
        ...parsed,
      };
    } catch {
      return DEFAULT_PROGRESS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    const root = document.documentElement;
    if (progress.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [progress.theme]);

  const toggleLesson = useCallback((lessonId: string) => {
    setProgress((prev) => {
      const exists = prev.completedLessons.includes(lessonId);
      return {
        ...prev,
        completedLessons: exists
          ? prev.completedLessons.filter((id) => id !== lessonId)
          : [...prev.completedLessons, lessonId],
      };
    });
  }, []);

  const markLessonComplete = useCallback((lessonId: string) => {
    setProgress((prev) => {
      if (prev.completedLessons.includes(lessonId)) return prev;
      return {
        ...prev,
        completedLessons: [...prev.completedLessons, lessonId],
      };
    });
  }, []);

  const markExerciseSolved = useCallback((exerciseId: string) => {
    setProgress((prev) => {
      if (prev.solvedExercises.includes(exerciseId)) return prev;
      return {
        ...prev,
        solvedExercises: [...prev.solvedExercises, exerciseId],
      };
    });
  }, []);

  const recordTicketResult = useCallback((ticketNum: number, grade: number) => {
    setProgress((prev) => {
      const nextScores = {
        ...prev.ticketScores,
        [ticketNum]: Math.max(prev.ticketScores[ticketNum] ?? 0, grade),
      };
      const mastered =
        grade >= 4 && !prev.masteredTickets.includes(ticketNum)
          ? [...prev.masteredTickets, ticketNum]
          : prev.masteredTickets;
      return {
        ...prev,
        ticketScores: nextScores,
        masteredTickets: mastered,
      };
    });
  }, []);

  const toggleTicketMastered = useCallback((ticketNum: number) => {
    setProgress((prev) => {
      const exists = prev.masteredTickets.includes(ticketNum);
      return {
        ...prev,
        masteredTickets: exists
          ? prev.masteredTickets.filter((n) => n !== ticketNum)
          : [...prev.masteredTickets, ticketNum],
      };
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress((prev) => ({
      ...DEFAULT_PROGRESS,
      theme: prev.theme,
    }));
  }, []);

  return {
    progress,
    toggleLesson,
    markLessonComplete,
    markExerciseSolved,
    recordTicketResult,
    toggleTicketMastered,
    toggleTheme,
    resetProgress,
  };
}
