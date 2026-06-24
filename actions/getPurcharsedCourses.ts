import prisma from '@/lib/prisma';
import { currentUser } from '@clerk/nextjs/server';
import { Chapter, Course } from '@/app/generated/prisma/client';

export const GetPurchasedCourses = async (): Promise<
  (Course & { chapters: Chapter[] })[] | null
> => {
  const user = await currentUser();

  if (!user?.id) {
    throw new Error('User not authenticated');
  }

  try {
    const purchasedCourses = await prisma.course.findMany({
      where: {
        purchases: {
          some: {
            userId: user.id,
          },
        },
        ispublished: true,
      },
      include: {
        chapters: {
          where: {
            ispublished: true,
          },
        },
      },
    });
    return purchasedCourses;
  } catch (error) {
    console.log('[GET_PURCHASED_COURSES]', error);
    return [];
  }
};
