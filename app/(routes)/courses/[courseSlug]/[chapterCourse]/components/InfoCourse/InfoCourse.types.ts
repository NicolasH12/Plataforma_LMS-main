import { Activity, Course, UserProgress } from '@/app/generated/prisma/client';

export type InfoCourseProps = {
  infocourse: Course & {
    activities: Activity[];
  };

  chapterCourseId: string;

  userProgress: UserProgress[];

  purchasedCourse: boolean;

  videoUrl: string | null | undefined;

  activity: Activity | undefined;

  userId: string;
};