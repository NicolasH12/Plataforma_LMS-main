import prisma from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { ActivityType } from '@/app/generated/prisma';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> },
) {
  try {
    const { userId } = await auth();
    const { courseId } = await params;
    const { title } = await req.json();

    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const dbUser = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!dbUser) {
      return new NextResponse('User not found', { status: 404 });
    }

    const course = await prisma.course.findUnique({
      where: {
        id: courseId,
        teacherId: dbUser.id,
      },
    });

    if (!course) {
      return new NextResponse('Course not found', { status: 404 });
    }

    const activityCount = await prisma.activity.count({
      where: { courseId },
    });

    const activity = await prisma.activity.create({
      data: {
        title,
        courseId,
        type: ActivityType.VIDEO,
        position: activityCount + 1,
      },
    });

    return NextResponse.json(activity);
  } catch (error) {
    console.log('[COURSE_ACTIVITY]', error);
    return new NextResponse('Internal Error', { status: 500 });
  }
}
