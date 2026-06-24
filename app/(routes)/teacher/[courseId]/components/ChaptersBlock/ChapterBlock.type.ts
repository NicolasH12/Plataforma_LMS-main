import { Chapter } from '@/app/generated/prisma/client';

export type ChapterBlocksProps = {
  idCourse: string;
  chapters: Chapter[] | null;
};
