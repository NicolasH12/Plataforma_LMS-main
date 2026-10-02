import prisma from '@/lib/prisma';

/**
 * Returns true if the user (identified by their Clerk ID) is actively enrolled in the course.
 */
export const getPurchaseCourseById = async (
  clerkUserId: string,
  courseId: string,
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
    console.log('[GET_PURCHASE_COURSE_BY_ID]', error);
    return false;
  }
};
