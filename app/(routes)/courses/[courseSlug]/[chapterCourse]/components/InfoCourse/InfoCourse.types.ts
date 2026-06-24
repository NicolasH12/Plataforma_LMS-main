import { Chapter, Course, UserProgress } from '@/app/generated/prisma/client';

export type InfoCourseProps = {
  infocourse: Course & {
    chapters: Chapter[];
  };
  chapterCourseId: string;
  userProgress: UserProgress[];
  purchasedCourse: boolean;
  videoUrl: string | null | undefined;
};
