import prisma from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

type Params = {
  courseId: string;
  chapterId: string;
};

/*
|--------------------------------------------------------------------------
| GET
|--------------------------------------------------------------------------
| Obtiene las preguntas del quiz para el estudiante.
|
| IMPORTANTE:
| Nunca enviamos correctAnswer al estudiante.
|--------------------------------------------------------------------------
*/

export async function GET(
  req: Request,
  {
    params,
  }: {
    params: Promise<Params>;
  },
) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return new NextResponse('Unauthorized', {
        status: 401,
      });
    }

    const { courseId, chapterId } = await params;

    /*
     * Buscar usuario
     */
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

    /*
     * Verificar que el estudiante esté inscrito
     * en el curso.
     */
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId: dbUser.id,
          courseId,
        },
      },
    });

    if (!enrollment) {
      return new NextResponse(
        'El estudiante no está inscrito en este curso',
        {
          status: 403,
        },
      );
    }

    /*
     * Buscar el quiz.
     *
     * Solo permitimos quizzes publicados.
     */
    const activity = await prisma.activity.findFirst({
      where: {
        id: chapterId,
        courseId,
        type: 'QUIZ',
        isPublished: true,
      },
    });

    if (!activity) {
      return new NextResponse('Quiz not found', {
        status: 404,
      });
    }

    /*
     * Verificar si el estudiante ya realizó
     * este quiz.
     */
    const existingAttempt =
      await prisma.quizAttempt.findUnique({
        where: {
          activityId_studentId: {
            activityId: chapterId,
            studentId: dbUser.id,
          },
        },
      });

    /*
     * Si ya existe un intento, no volvemos a
     * mostrar las preguntas.
     *
     * Devolvemos únicamente el resultado.
     */
    if (existingAttempt) {
      return NextResponse.json({
        attempt: {
          score: existingAttempt.score,
          correctCount: existingAttempt.correctCount,
          totalQuestions: existingAttempt.totalQuestions,
          totalPoints: existingAttempt.totalPoints,
          maxPoints: existingAttempt.maxPoints,
          durationSeconds:
            existingAttempt.durationSeconds,
        },
      });
    }

    /*
     * Verificar fecha límite.
     */
    if (
      activity.dueDate &&
      new Date() > activity.dueDate
    ) {
      return new NextResponse(
        'La fecha límite del quiz ya terminó',
        {
          status: 400,
        },
      );
    }

    /*
     * Obtener preguntas.
     */
    const quizItems = await prisma.quizItem.findMany({
      where: {
        activityId: chapterId,
      },
      orderBy: {
        position: 'asc',
      },
    });

    /*
     * Nunca enviamos correctAnswer.
     */
    const questions = quizItems.map((item) => ({
      id: item.id,
      question: item.question,
      options: Array.isArray(item.options)
        ? item.options
        : [],
      points: item.points,
    }));

    return NextResponse.json({
      activity: {
        id: activity.id,
        title: activity.title,
        description: activity.description,
        maxScore: activity.maxScore,
        dueDate: activity.dueDate,
      },
      questions,
    });
  } catch (error) {
    console.error(
      '========== ERROR OBTENIENDO QUIZ ESTUDIANTE ==========',
    );

    console.error(error);

    return new NextResponse('Internal Error', {
      status: 500,
    });
  }
}

/*
|--------------------------------------------------------------------------
| POST
|--------------------------------------------------------------------------
| Recibe las respuestas del estudiante,
| califica automáticamente y guarda QuizAttempt.
|--------------------------------------------------------------------------
*/

export async function POST(
  req: Request,
  {
    params,
  }: {
    params: Promise<Params>;
  },
) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return new NextResponse('Unauthorized', {
        status: 401,
      });
    }

    const { courseId, chapterId } = await params;

    const body = await req.json();

    /*
     * Validar respuestas
     */
    if (
      !body.answers ||
      typeof body.answers !== 'object' ||
      Array.isArray(body.answers)
    ) {
      return new NextResponse(
        'Las respuestas no tienen un formato válido',
        {
          status: 400,
        },
      );
    }

    /*
     * Buscar usuario
     */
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

    /*
     * Verificar inscripción
     */
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId: dbUser.id,
          courseId,
        },
      },
    });

    if (!enrollment) {
      return new NextResponse(
        'El estudiante no está inscrito en este curso',
        {
          status: 403,
        },
      );
    }

    /*
     * Buscar actividad
     */
    const activity = await prisma.activity.findFirst({
      where: {
        id: chapterId,
        courseId,
        type: 'QUIZ',
        isPublished: true,
      },
    });

    if (!activity) {
      return new NextResponse('Quiz not found', {
        status: 404,
      });
    }

    /*
     * Verificar fecha límite
     */
    if (
      activity.dueDate &&
      new Date() > activity.dueDate
    ) {
      return new NextResponse(
        'La fecha límite del quiz ya terminó',
        {
          status: 400,
        },
      );
    }

    /*
     * Verificar si ya existe un intento.
     *
     * Actualmente el modelo tiene:
     *
     * @@unique([activityId, studentId])
     *
     * Por lo tanto, permitimos un solo intento.
     */
    const existingAttempt =
      await prisma.quizAttempt.findUnique({
        where: {
          activityId_studentId: {
            activityId: chapterId,
            studentId: dbUser.id,
          },
        },
      });

    if (existingAttempt) {
      return new NextResponse(
        'Ya realizaste este quiz',
        {
          status: 400,
        },
      );
    }

    /*
     * Obtener preguntas con las respuestas correctas.
     *
     * Esto solamente ocurre en el servidor.
     */
    const questions = await prisma.quizItem.findMany({
      where: {
        activityId: chapterId,
      },
      orderBy: {
        position: 'asc',
      },
    });

    if (questions.length === 0) {
      return new NextResponse(
        'El quiz no tiene preguntas',
        {
          status: 400,
        },
      );
    }

    /*
     * Calificación
     */
    let correctCount = 0;
    let totalPoints = 0;
    let earnedPoints = 0;

    for (const question of questions) {
      const points = Number(question.points);

      totalPoints += points;

      const studentAnswer =
        body.answers[question.id];

      /*
       * Verificar que el estudiante haya
       * enviado una respuesta.
       */
      if (
        typeof studentAnswer !== 'string'
      ) {
        return new NextResponse(
          `Falta responder la pregunta: ${question.question}`,
          {
            status: 400,
          },
        );
      }

      /*
       * Verificar que la respuesta enviada
       * realmente exista entre las opciones.
       */
      const options = Array.isArray(
        question.options,
      )
        ? question.options
        : [];

      if (!options.includes(studentAnswer)) {
        return new NextResponse(
          'Se recibió una respuesta inválida',
          {
            status: 400,
          },
        );
      }

      /*
       * Comparar respuesta.
       */
      if (
        studentAnswer === question.correctAnswer
      ) {
        correctCount++;

        earnedPoints += points;
      }
    }

    /*
     * Calcular nota.
     *
     * Si el profesor definió maxScore,
     * normalizamos la nota para que el resultado
     * corresponda a esa escala.
     *
     * Ejemplo:
     *
     * preguntas = 5 puntos
     * obtenidos = 4
     * maxScore = 10
     *
     * resultado = 8
     */
    const maxPoints =
      activity.maxScore ?? totalPoints;

    const score =
      totalPoints > 0
        ? (earnedPoints / totalPoints) * maxPoints
        : 0;

    /*
     * Calcular duración.
     */
    const submittedAt = new Date();

    let startedAt = submittedAt;

    if (body.startedAt) {
      const parsedStartedAt = new Date(
        body.startedAt,
      );

      if (
        !Number.isNaN(
          parsedStartedAt.getTime(),
        ) &&
        parsedStartedAt <= submittedAt
      ) {
        startedAt = parsedStartedAt;
      }
    }

    const durationSeconds = Math.max(
      0,
      Math.floor(
        (submittedAt.getTime() -
          startedAt.getTime()) /
          1000,
      ),
    );

    /*
     * Guardar intento.
     */
    const attempt =
      await prisma.quizAttempt.create({
        data: {
          activityId: chapterId,
          studentId: dbUser.id,

          answers: body.answers,

          score,

          correctCount,

          totalQuestions: questions.length,

          totalPoints,

          maxPoints,

          startedAt,

          submittedAt,

          durationSeconds,
        },
      });

    /*
     * Resultado para el estudiante.
     */
    return NextResponse.json({
      result: {
        score: attempt.score,
        correctCount: attempt.correctCount,
        totalQuestions:
          attempt.totalQuestions,
        totalPoints: attempt.totalPoints,
        maxPoints: attempt.maxPoints,
        durationSeconds:
          attempt.durationSeconds,
      },
    });
  } catch (error) {
    console.error(
      '========== ERROR CALIFICANDO QUIZ ==========',
    );

    console.error(error);

    return new NextResponse(
      'No se pudo calificar el quiz',
      {
        status: 500,
      },
    );
  }
}