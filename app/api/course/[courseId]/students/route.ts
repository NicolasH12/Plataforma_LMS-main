import prisma from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> },
) {
  try {
    const { userId } = await auth();
    const { courseId } = await params;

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

    // Obtener estudiantes inscritos
    const enrolled = await prisma.enrollment.findMany({
      where: { courseId },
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

    // Obtener estudiantes disponibles (que no estén inscritos)
    const enrolledUserIds = enrolled.map((e) => e.userId);
    const available = await prisma.user.findMany({
      where: {
        id: {
          notIn: [dbUser.id, ...enrolledUserIds], // Excluir profesor e inscritos
        },
        role: 'ESTUDIANTE',
      },
      select: {
        id: true,
        name: true,
        email: true,
        avatarUrl: true,
      },
    });

    return NextResponse.json({ enrolled, available });
  } catch (error) {
    console.log('[COURSE_STUDENTS_GET]', error);
    return new NextResponse('Internal Error', { status: 500 });
  }
}
