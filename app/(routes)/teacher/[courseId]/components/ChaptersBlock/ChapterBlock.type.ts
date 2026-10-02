import { Activity } from '@/app/generated/prisma/client';

export type ChapterBlocksProps = {
  idCourse: string;
  chapters: Activity[] | null;
};
