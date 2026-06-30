import { getOrCreateUser } from '@/lib/user';
import prisma from '@/lib/prisma';
import { UserProgress } from '@/app/generated/prisma';

export const getUserProgress = async (): Promise<UserProgress[]> => {
  try {
    const dbUser = await getOrCreateUser();

    const progress = await prisma.userProgress.findMany({
      where: {
        userId: dbUser.id,
      },
    });

    return progress;
  } catch (error) {
    console.log('[getUserProgress]', error);
    return [];
  }
};
