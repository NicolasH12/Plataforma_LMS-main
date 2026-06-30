import { Activity } from '@/app/generated/prisma/client';

export type ChapterFormProps = {
  chapter: Activity | null;
  courseId: string;
};
