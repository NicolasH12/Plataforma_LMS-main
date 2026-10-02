import prisma from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> },
) {
  try {
    const { userId } = await auth();
    const { courseId } = await params;
    const { studentId } = await req.json();

    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const dbUser = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!dbUser) {
      return new NextResponse('User not found', { status: 404 });
    }

    // Verificar que el curso pertenece al profesor
    const course = await prisma.course.findUnique({
      where: {
        id: courseId,
        teacherId: dbUser.id,
      },
    });

    if (!course) {
      return new NextResponse('Course not found', { status: 404 });
    }

    // Verificar que el estudiante existe
    const student = await prisma.user.findUnique({
      where: { id: studentId },
    });

    if (!student) {
      return new NextResponse('Student not found', { status: 404 });
    }

    // Crear inscripción
    const enrollment = await prisma.enrollment.create({
      data: {
        userId: studentId,
        courseId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
    });

    return NextResponse.json(enrollment);
  } catch (error: any) {
    if (error.code === 'P2002') {
      return new NextResponse('Student already enrolled', { status: 400 });
    }
    console.log('[COURSE_STUDENTS_ENROLL]', error);
    return new NextResponse('Internal Error', { status: 500 });
  }
}
