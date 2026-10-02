import { Activity, Course } from '@/app/generated/prisma/client';

export type HeroBlockCourseProps = {
  course: Course & { activities: Activity[] };
  purcharseCourse: boolean;
};
