import { Course, Activity } from '@/app/generated/prisma/client';

export type ListCoursesProps = {
  title: string;
  courses: (Course & { activities: Activity[] })[] | null;
};
