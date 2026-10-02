import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

import prisma from '@/lib/prisma';

export async function GET(
  req: Request,
  {
    params,
  }: {
    params: Promise<{
      courseId: string;
      chapterId: string;
    }>;
  }
) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const { courseId, chapterId } = await params;

    // Buscar usuario de la base de datos
    const dbUser = await prisma.user.findUnique({
      where: {
        clerkId: userId,
      },
    });

    if (!dbUser) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      );
    }

    // Verificar que el curso pertenece al profesor
    const course = await prisma.course.findUnique({
      where: {
        id: courseId,
      },
      select: {
        id: true,
        teacherId: true,
      },
    });

    if (!course) {
      return NextResponse.json(
        { error: 'Curso no encontrado' },
        { status: 404 }
      );
    }

    if (course.teacherId !== dbUser.id) {
      return NextResponse.json(
        { error: 'No tienes permisos para consultar este quiz' },
        { status: 403 }
      );
    }

    // Buscar la actividad
    const activity = await prisma.activity.findFirst({
      where: {
        id: chapterId,
        courseId,
        type: 'QUIZ',
      },
      select: {
        id: true,
        title: true,
        maxScore: true,
        dueDate: true,
      },
    });

    if (!activity) {
      return NextResponse.json(
        { error: 'Quiz no encontrado' },
        { status: 404 }
      );
    }

    // Obtener todos los estudiantes matriculados
    const enrollments = await prisma.enrollment.findMany({
      where: {
        courseId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            imageUrl: true,
          },
        },
      },
      orderBy: {
        user: {
          name: 'asc',
        },
      },
    });

    // Obtener los intentos realizados
    const attempts = await prisma.quizAttempt.findMany({
      where: {
        activityId: activity.id,
      },
      select: {
        id: true,
        studentId: true,
        score: true,
        correctCount: true,
        totalQuestions: true,
        totalPoints: true,
        maxPoints: true,
        startedAt: true,
        submittedAt: true,
        durationSeconds: true,
      },
    });

    // Convertimos los intentos en un mapa para buscarlos rápidamente
    const attemptsMap = new Map(
      attempts.map((attempt) => [
        attempt.studentId,
        attempt,
      ])
    );

    // Combinar estudiantes + intento
    const students = enrollments.map((enrollment) => {
      const attempt = attemptsMap.get(enrollment.userId);

      if (!attempt) {
        return {
          student: enrollment.user,
          completed: false,
          status: 'PENDIENTE',
          attempt: null,
        };
      }

      return {
        student: enrollment.user,
        completed: true,
        status: 'REALIZADO',
        attempt: {
          id: attempt.id,
          score: attempt.score,
          maxPoints: attempt.maxPoints,
          correctCount: attempt.correctCount,
          totalQuestions: attempt.totalQuestions,
          totalPoints: attempt.totalPoints,
          startedAt: attempt.startedAt,
          submittedAt: attempt.submittedAt,
          durationSeconds: attempt.durationSeconds,
        },
      };
    });

    const completedCount = students.filter(
      (student) => student.completed
    ).length;

    const pendingCount = students.length - completedCount;

    return NextResponse.json({
      activity: {
        id: activity.id,
        title: activity.title,
        maxScore: activity.maxScore,
        dueDate: activity.dueDate,
      },

      summary: {
        totalStudents: students.length,
        completed: completedCount,
        pending: pendingCount,
      },

      students,
    });
  } catch (error) {
    console.error(
      '[QUIZ_ATTEMPTS_GET]',
      error
    );

    return NextResponse.json(
      {
        error: 'Error interno del servidor',
      },
      {
        status: 500,
      }
    );
  }
}