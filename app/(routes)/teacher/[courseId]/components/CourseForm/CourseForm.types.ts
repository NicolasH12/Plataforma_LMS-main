import { Activity, Course } from '@/app/generated/prisma/client';

export type CourseFormProps = {
  course: courseWithRelations;
};

type courseWithRelations = Course & { activities: Activity[] };
