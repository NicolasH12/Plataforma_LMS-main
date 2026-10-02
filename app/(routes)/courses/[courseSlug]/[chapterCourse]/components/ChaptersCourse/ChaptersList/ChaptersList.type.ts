import { Activity, UserProgress } from '@/app/generated/prisma/client';

export type ChaptersListProps = {
  activities: Activity[] | null;
  courseSlug: string;
  currentChapter: string;
  userProgress: UserProgress[];
};
