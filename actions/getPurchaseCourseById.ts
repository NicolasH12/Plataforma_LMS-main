import prisma from '@/lib/prisma';

export const getPurchaseCourseById = async (
  userId: string,
  courseId: string,
): Promise<boolean> => {
  try {
    const prucharse = await prisma.purchase.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
      include: {
        course: true,
      },
    });
    return !!prucharse;
  } catch (error) {
    console.log('[GET_PURCHASE_COURSE_BY_ID]', error);
    return false;
  }
};
