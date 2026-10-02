import prisma from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { getOrCreateUserByClerkId } from '@/lib/user';
import { NextResponse } from 'next/server';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> },
) {
  const { userId } = await auth();
  const { courseId } = await params;

  if (!userId) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  try {
    // Ensure user exists in our database
    const dbUser = await getOrCreateUserByClerkId(userId);

    const existingEnrollment = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId: dbUser.id,
          courseId,
        },
      },
    });

    if (existingEnrollment) {
      return new NextResponse('Already enrolled', { status: 400 });
    }

    await prisma.enrollment.create({
      data: {
        userId: dbUser.id,
        courseId,
        status: 'ACTIVO',
      },
    });

    return new NextResponse('Enrolled', { status: 200 });
  } catch (error) {
    console.error('[COURSE_ENROLL]', error);
    return new NextResponse('Internal Error', { status: 500 });
  }
}
