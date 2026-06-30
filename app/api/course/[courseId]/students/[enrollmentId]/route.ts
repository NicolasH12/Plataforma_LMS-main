import prisma from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ courseId: string; enrollmentId: string }> },
) {
  try {
    const { userId } = await auth();
    const { courseId, enrollmentId } = await params;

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

    // Verificar que la inscripción existe y pertenece al curso
    const enrollment = await prisma.enrollment.findUnique({
      where: { id: enrollmentId },
    });

    if (!enrollment || enrollment.courseId !== courseId) {
      return new NextResponse('Enrollment not found', { status: 404 });
    }

    // Eliminar inscripción
    await prisma.enrollment.delete({
      where: { id: enrollmentId },
    });

    return new NextResponse('Enrollment deleted', { status: 200 });
  } catch (error) {
    console.log('[COURSE_STUDENTS_DELETE]', error);
    return new NextResponse('Internal Error', { status: 500 });
  }
}
