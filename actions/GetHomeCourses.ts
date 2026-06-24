import prisma from '@/lib/prisma';
import { Chapter, Course } from '@/app/generated/prisma/client';

export const GetHomeCourses = async (): Promise<
  (Course & { chapters: Chapter[] })[] | null
> => {
  try {
    const courses = await prisma.course.findMany({
      where: {
        ispublished: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        chapters: {
          where: {
            ispublished: true,
          },
        },
      },
    });

    return courses;
  } catch (error) {
    console.log('[GET_HOME_COURSES]', error);
    return null;
  }
};
