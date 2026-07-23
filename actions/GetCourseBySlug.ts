import prisma from '@/lib/prisma';
import { Activity, Course } from '@/app/generated/prisma';

export const getCourseBySlug = async (
  slug: string,
): Promise<(Course & { activities: Activity[] }) | null> => {
  try {
    const course = await prisma.course.findUnique({
      where: {
        slug: slug,
        isPublished: true,
      },
      include: {
        activities: {
          where: {
            isPublished: true,
          },
          orderBy: {
            position: 'asc',
          },
        },
      },
    });
    console.log("==============");
  console.log(course);
  console.log("==============");

    return course;
  } catch (error) {
    console.log('[GET_COURSE_BY_SLUG]', error);
    return null;
  }
};
