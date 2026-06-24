import prisma from '@/lib/prisma';
import { Chapter, Course } from '@/app/generated/prisma/client';

export const getCourseBySlug = async (
  slug: string,
): Promise<(Course & { chapters: Chapter[] }) | null> => {
  try {
    const course = await prisma.course.findUnique({
      where: {
        slug: slug,
        ispublished: true,
      },
      include: {
        chapters: {
          where: {
            ispublished: true,
          },
          orderBy: {
            position: 'asc',
          },
        },
      },
    });

    return course;
  } catch (error) {
    console.log('[GET_COURSE_BY_SLUG]', error);
    return null;
  }
};
