import prisma from '@/lib/prisma';
import { currentUser } from '@clerk/nextjs/server';
import { Activity, Course } from '@/app/generated/prisma';
import { getOrCreateUser } from '@/lib/user';
import { redirect } from 'next/navigation';

export const GetMyCourses = async (): Promise<
  (Course & { activities: Activity[] })[] | null
> => {
  try {
    const clerkUser = await currentUser();

    if (!clerkUser) {
      redirect('/login');
    }

    const dbUser = await getOrCreateUser();

    const courses = await prisma.course.findMany({
      where: {
        teacherId: dbUser.id,
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        activities: true,
      },
    });

    return courses;
  } catch (error) {
    console.log('[GET_MY_COURSES]', error);
    return null;
  }
};
