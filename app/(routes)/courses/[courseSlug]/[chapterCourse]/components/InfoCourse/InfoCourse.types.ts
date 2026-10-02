import {
  Activity,
  Attachment,
  Course,
  UserProgress,
} from '@/app/generated/prisma/client';

export type InfoCourseProps = {
  infocourse: Course & {
    activities: Activity[];
  };

  chapterCourseId: string;

  userProgress: UserProgress[];

  purchasedCourse: boolean;

  videoUrl: string | null | undefined;

  activity:
    | (Activity & {
        attachments: Attachment[];
      })
    | undefined;

  userId: string;
};