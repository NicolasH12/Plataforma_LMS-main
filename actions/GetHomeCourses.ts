import prisma from '@/lib/prisma';
import { Activity, Course } from '@/app/generated/prisma';

export const GetHomeCourses = async (): Promise<
  (Course & { activities: Activity[] })[] | null
> => {
  try {
    const courses = await prisma.course.findMany({
      where: {
        isPublished: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        activities: {
          where: {
            isPublished: true,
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
