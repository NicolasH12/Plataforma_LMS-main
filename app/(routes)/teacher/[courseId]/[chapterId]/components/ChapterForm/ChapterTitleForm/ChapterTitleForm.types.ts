import { Activity } from '@/app/generated/prisma/client';

export type ChapterTitleFormProps = {
  courseId: string;
  chapter: Activity;
};
