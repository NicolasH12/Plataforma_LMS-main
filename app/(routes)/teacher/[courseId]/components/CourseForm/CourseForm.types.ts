import { Chapter, Course } from '@/app/generated/prisma/client';

export type CourseFormProps = {
  course: courseWithRelations;
};

type courseWithRelations = Course & { chaperts: Chapter[] };
