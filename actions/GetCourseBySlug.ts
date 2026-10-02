import prisma from '@/lib/prisma';
import {
  Activity,
  Attachment,
  Course,
} from '@/app/generated/prisma';

export const getCourseBySlug = async (
  slug: string,
): Promise<
  | (Course & {
      activities: (Activity & {
        attachments: Attachment[];
      })[];
    })
  | null
> => {
  try {
    const course = await prisma.course.findUnique({
      where: {
        slug,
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

          include: {
            attachments: true,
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