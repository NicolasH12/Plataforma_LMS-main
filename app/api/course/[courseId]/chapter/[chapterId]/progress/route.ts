import prisma from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ courseId: string; chapterId: string }> },
) {
  const { userId } = await auth();
  const { courseId, chapterId } = await params;
  const { isCompleted } = await req.json();

  try {
    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // Resolve the internal user ID from Clerk ID
    const dbUser = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!dbUser) {
      return new NextResponse('User not found', { status: 404 });
    }

    // chapterId in the URL corresponds to an Activity ID
    const activity = await prisma.activity.findUnique({
      where: { id: chapterId },
      select: { courseId: true },
    });

    if (!activity || activity.courseId !== courseId) {
      return new NextResponse('Activity not found', { status: 404 });
    }

    const userProgress = await prisma.userProgress.upsert({
      where: {
        userId_activityId: {
          userId: dbUser.id,
          activityId: chapterId,
        },
      },
      update: {
        isCompleted,
        completedAt: isCompleted ? new Date() : null,
      },
      create: {
        userId: dbUser.id,
        activityId: chapterId,
        isCompleted,
        completedAt: isCompleted ? new Date() : null,
      },
    });

    return NextResponse.json(userProgress);
  } catch (error) {
    console.error('Error updating progress:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
