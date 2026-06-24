import prisma from '@/lib/prisma';

export const getIsPurchasedCourse = async (
  courseId: string,
  userId: string,
): Promise<boolean> => {
  try {
    const purchase = await prisma.purchase.findFirst({
      where: {
        courseId,
        userId,
      },
    });
    return !!purchase;
  } catch (error) {
    console.log('[getIsPurchasedCourse]', error);
    return false;
  }
};
