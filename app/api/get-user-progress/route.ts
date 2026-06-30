import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    // clerkUserId is the Clerk ID passed from the client
    const { courseId, userId: clerkUserId } = body;

    if (!courseId || !clerkUserId) {
      return new NextResponse('Missing data', { status: 400 });
    }

    // Resolve internal user
    const dbUser = await prisma.user.findUnique({
      where: { clerkId: clerkUserId },
    });

    if (!dbUser) {
      return NextResponse.json({ progress: 0 });
    }

    // Check enrollment
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        userId: dbUser.id,
        courseId,
        status: 'ACTIVO',
      },
    });

    if (!enrollment) {
      return NextResponse.json({ progress: 0 });
    }

    const totalActivities = await prisma.activity.count({
      where: { courseId, isPublished: true },
    });

    if (totalActivities === 0) {
      return NextResponse.json({ progress: 0 });
    }

    const completedActivities = await prisma.userProgress.count({
      where: {
        userId: dbUser.id,
        isCompleted: true,
        activity: { courseId },
      },
    });

    const progressPercentage = Math.round(
      (completedActivities / totalActivities) * 100,
    );

    return NextResponse.json({ progress: progressPercentage });
  } catch (error) {
    console.error('[get-user-progress]', error);
    return new NextResponse('Internal error', { status: 500 });
  }
}
