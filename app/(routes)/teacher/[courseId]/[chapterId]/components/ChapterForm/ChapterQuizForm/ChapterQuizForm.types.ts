import { Activity } from '@/app/generated/prisma/client';

export interface ChapterQuizFormProps {
  activity: Activity;
  courseId: string;
}

export interface QuizQuestion {
  id?: string;
  question: string;
  options: string[];
  correctAnswer: string;
  points: number;
}