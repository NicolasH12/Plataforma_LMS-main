import prisma from '@/lib/prisma';
import { currentUser } from '@clerk/nextjs/server';
import { getOrCreateUser } from '@/lib/user';

export const DebugMyCourses = async () => {
  try {
    const clerkUser = await currentUser();
    console.log('Clerk User:', clerkUser?.id, clerkUser?.emailAddresses[0]?.emailAddress);

    if (!clerkUser) {
      return { message: 'No user logged in' };
    }

    const dbUser = await getOrCreateUser();
    console.log('DB User:', dbUser.id, dbUser.email);

    const courses = await prisma.course.findMany({
      where: {
        teacherId: dbUser.id,
      },
    });
    console.log('Courses found:', courses.length);

    return {
      clerkUserId: clerkUser.id,
      dbUserId: dbUser.id,
      coursesCount: courses.length,
      courses: courses,
    };
  } catch (error) {
    console.error('[DEBUG_MY_COURSES]', error);
    return { error: String(error) };
  }
};
