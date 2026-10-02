import prisma from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

/*
 * GET
 * Obtiene las preguntas existentes del quiz
 */
export async function GET(
  req: Request,
  {
    params,
  }: {
    params: Promise<{
      courseId: string;
      chapterId: string;
    }>;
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
     * Verificar que el curso pertenezca al profesor
     */
    const course = await prisma.course.findFirst({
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

    /*
     * Verificar que la actividad sea un Quiz
     */
    const activity = await prisma.activity.findFirst({
      where: {
        id: chapterId,
        courseId,
        type: 'QUIZ',
      },
    });

    if (!activity) {
      return new NextResponse('Quiz not found', {
        status: 404,
      });
    }

    /*
     * Obtener preguntas
     *
     * Se ordenan por position para mantener
     * el mismo orden en que fueron creadas.
     */
    const questions = await prisma.quizItem.findMany({
      where: {
        activityId: chapterId,
      },
      orderBy: {
        position: 'asc',
      },
    });

    return NextResponse.json(questions);
  } catch (error) {
    console.error(
      '========== ERROR OBTENIENDO QUIZ =========='
    );
    console.error(error);

    return new NextResponse('Internal Error', {
      status: 500,
    });
  }
}

/*
 * PUT
 * Guarda y actualiza las preguntas del quiz
 */
export async function PUT(
  req: Request,
  {
    params,
  }: {
    params: Promise<{
      courseId: string;
      chapterId: string;
    }>;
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

    console.log('========== GUARDANDO PREGUNTAS QUIZ ==========');
    console.log('Course:', courseId);
    console.log('Activity:', chapterId);
    console.log('Questions:', body.questions);

    /*
     * Validar que questions sea un arreglo
     */
    if (!Array.isArray(body.questions)) {
      return new NextResponse(
        'Las preguntas deben enviarse como un arreglo',
        {
          status: 400,
        },
      );
    }

    if (body.questions.length === 0) {
      return new NextResponse(
        'El quiz debe tener al menos una pregunta',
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
     * Verificar que el curso pertenezca al profesor
     */
    const course = await prisma.course.findFirst({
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

    /*
     * Verificar que la actividad exista
     * y sea un QUIZ
     */
    const activity = await prisma.activity.findFirst({
      where: {
        id: chapterId,
        courseId,
        type: 'QUIZ',
      },
    });

    if (!activity) {
      return new NextResponse('Quiz not found', {
        status: 404,
      });
    }

    /*
     * Validar cada pregunta antes de modificar
     * la base de datos.
     */
    for (
      let index = 0;
      index < body.questions.length;
      index++
    ) {
      const question = body.questions[index];

      /*
       * Pregunta
       */
      if (
        typeof question.question !== 'string' ||
        !question.question.trim()
      ) {
        return new NextResponse(
          `La pregunta ${index + 1} no tiene contenido`,
          {
            status: 400,
          },
        );
      }

      /*
       * Opciones
       */
      if (
        !Array.isArray(question.options) ||
        question.options.length !== 4
      ) {
        return new NextResponse(
          `La pregunta ${index + 1} debe tener exactamente 4 opciones`,
          {
            status: 400,
          },
        );
      }

      /*
       * Verificar que ninguna opción esté vacía
       */
      for (
        let optionIndex = 0;
        optionIndex < question.options.length;
        optionIndex++
      ) {
        if (
          typeof question.options[optionIndex] !== 'string' ||
          !question.options[optionIndex].trim()
        ) {
          return new NextResponse(
            `La opción ${String.fromCharCode(
              65 + optionIndex,
            )} de la pregunta ${index + 1} está vacía`,
            {
              status: 400,
            },
          );
        }
      }

      /*
       * Respuesta correcta
       */
      if (
        typeof question.correctAnswer !== 'string' ||
        !question.correctAnswer.trim()
      ) {
        return new NextResponse(
          `La pregunta ${index + 1} no tiene respuesta correcta`,
          {
            status: 400,
          },
        );
      }

      /*
       * La respuesta correcta debe existir
       * dentro de las opciones.
       */
      if (
        !question.options.includes(
          question.correctAnswer,
        )
      ) {
        return new NextResponse(
          `La respuesta correcta de la pregunta ${
            index + 1
          } no coincide con sus opciones`,
          {
            status: 400,
          },
        );
      }

      /*
       * Puntaje
       */
      const points = Number(question.points);

      if (
        Number.isNaN(points) ||
        points <= 0
      ) {
        return new NextResponse(
          `El puntaje de la pregunta ${
            index + 1
          } debe ser mayor que 0`,
          {
            status: 400,
          },
        );
      }
    }

    /*
     * Obtener las preguntas que ya existen
     */
    const existingQuestions =
      await prisma.quizItem.findMany({
        where: {
          activityId: chapterId,
        },
        orderBy: {
          position: 'asc',
        },
      });

    /*
     * Guardar todo en una transacción.
     *
     * Esto significa:
     *
     * - Las preguntas existentes se actualizan.
     * - Las nuevas se crean.
     * - Las eliminadas del formulario se eliminan.
     * - Si ocurre un error, no queda la base de datos
     *   parcialmente modificada.
     */
    const savedQuestions =
      await prisma.$transaction(async (tx) => {
        const submittedIds = body.questions
          .map((question: { id?: string }) => question.id)
          .filter(
            (id: string | undefined): id is string =>
              Boolean(id),
          );

        /*
         * Eliminar preguntas que estaban en la base de datos
         * pero ya no vienen en el formulario.
         */
        await tx.quizItem.deleteMany({
          where: {
            activityId: chapterId,
            ...(submittedIds.length > 0
              ? {
                  id: {
                    notIn: submittedIds,
                  },
                }
              : {}),
          },
        });

        /*
         * Actualizar existentes y crear nuevas
         */
        const result = [];

        for (
          let index = 0;
          index < body.questions.length;
          index++
        ) {
          const question = body.questions[index];

          const data = {
            question: question.question.trim(),

            options: question.options.map(
              (option: string) => option.trim(),
            ),

            correctAnswer:
              question.correctAnswer.trim(),

            points: Number(question.points),

            position: index + 1,
          };

          /*
           * Si la pregunta ya tiene ID,
           * verificamos que pertenezca a este quiz.
           */
          if (question.id) {
            const existingQuestion =
              existingQuestions.find(
                (item) =>
                  item.id === question.id,
              );

            if (!existingQuestion) {
              throw new Error(
                `La pregunta ${question.id} no pertenece a este quiz`,
              );
            }

            const updated =
              await tx.quizItem.update({
                where: {
                  id: question.id,
                },
                data,
              });

            result.push(updated);
          } else {
            /*
             * Pregunta nueva
             */
            const created =
              await tx.quizItem.create({
                data: {
                  activityId: chapterId,
                  ...data,
                },
              });

            result.push(created);
          }
        }

        return result;
      });

    console.log(
      '========== PREGUNTAS GUARDADAS =========='
    );

    console.log(
      savedQuestions.map((question) => ({
        id: question.id,
        position: question.position,
        question: question.question,
      })),
    );

    return NextResponse.json(savedQuestions);
  } catch (error) {
    console.error(
      '========== ERROR GUARDANDO PREGUNTAS =========='
    );
    console.error(error);

    return new NextResponse(
      'No se pudieron guardar las preguntas',
      {
        status: 500,
      },
    );
  }
}