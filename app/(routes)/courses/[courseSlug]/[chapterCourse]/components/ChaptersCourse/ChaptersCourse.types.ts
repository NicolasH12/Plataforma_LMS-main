import { Activity, UserProgress } from '@/app/generated/prisma/client';

export type ChaptersCourseProps = {
  activities: Activity[] | null;
  courseSlug: string;
  chapterCourse: string;
  userProgress: UserProgress[];
};
