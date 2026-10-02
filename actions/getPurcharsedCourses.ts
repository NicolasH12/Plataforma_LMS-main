import prisma from '@/lib/prisma';
import { currentUser } from '@clerk/nextjs/server';
import { Activity, Course } from '@/app/generated/prisma';

export const GetPurchasedCourses = async (): Promise<
  (Course & { activities: Activity[] })[] | null
> => {
  const clerkUser = await currentUser();

  if (!clerkUser?.id) {
    throw new Error('User not authenticated');
  }

  try {
    const enrolledCourses = await prisma.course.findMany({
      where: {
        enrollments: {
          some: {
            user: { clerkId: clerkUser.id },
            status: 'ACTIVO',
          },
        },
        isPublished: true,
      },
      include: {
        activities: {
          where: {
            isPublished: true,
          },
        },
      },
    });
    return enrolledCourses;
  } catch (error) {
    console.log('[GET_PURCHASED_COURSES]', error);
    return [];
  }
};
