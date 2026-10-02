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

    const body = await req.json();

    const {
      title,
      type,
    }: {
      title: string;
      type?: ActivityType;
    } = body;

    if (!userId) {
      return new NextResponse('Unauthorized', {
        status: 401,
      });
    }

    if (!title?.trim()) {
      return new NextResponse(
        'El título es obligatorio',
        {
          status: 400,
        },
      );
    }

    const dbUser = await prisma.user.findUnique({
      where: {
        clerkId: userId,
      },
    });

    if (!dbUser) {
      return new NextResponse('User not found', {
        status: 404,
      });
    }

    const course = await prisma.course.findUnique({
      where: {
        id: courseId,
        teacherId: dbUser.id,
      },
    });

    if (!course) {
      return new NextResponse('Course not found', {
        status: 404,
      });
    }

    const activityCount = await prisma.activity.count({
      where: {
        courseId,
      },
    });

    const activityType =
      type ?? ActivityType.VIDEO;

    const validTypes = Object.values(ActivityType);

    if (!validTypes.includes(activityType)) {
      return new NextResponse(
        'Tipo de actividad inválido',
        {
          status: 400,
        },
      );
    }

    const activity = await prisma.activity.create({
      data: {
        title: title.trim(),
        courseId,
        type: activityType,
        position: activityCount + 1,
      },
    });

    return NextResponse.json(activity);
  } catch (error) {
    console.error('[COURSE_ACTIVITY]', error);

    return new NextResponse(
      'Internal Error',
      {
        status: 500,
      },
    );
  }
}