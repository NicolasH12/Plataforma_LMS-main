import prisma from '@/lib/prisma';

/**
 * Returns true if the user (identified by their Clerk ID) is actively enrolled in the course.
 */
export const getIsPurchasedCourse = async (
  courseId: string,
  clerkUserId: string,
): Promise<boolean> => {
  try {
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        courseId,
        user: { clerkId: clerkUserId },
        status: 'ACTIVO',
      },
    });
    return !!enrollment;
  } catch (error) {
    console.log('[getIsPurchasedCourse]', error);
    return false;
  }
};
