import { Chapter } from '@/app/generated/prisma/client';

export type ChapterFormProps = {
  chapter: Chapter | null;
  courseId: string;
};
