import prisma from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export async function POST(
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
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 },
      );
    }

    const { courseId, chapterId } = await params;

    const teacher = await prisma.user.findUnique({
      where: {
        clerkId: userId,
      },
    });

    if (!teacher) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 },
      );
    }

    const course = await prisma.course.findFirst({
      where: {
        id: courseId,
        teacherId: teacher.id,
      },
    });

    if (!course) {
      return NextResponse.json(
        { error: 'No tienes permiso para modificar este curso' },
        { status: 403 },
      );
    }

    const activity = await prisma.activity.findFirst({
      where: {
        id: chapterId,
        courseId,
      },
    });

    if (!activity) {
      return NextResponse.json(
        { error: 'Actividad no encontrada' },
        { status: 404 },
      );
    }

    const body = await req.json();

    const { url, name } = body;

    if (!url || !name) {
      return NextResponse.json(
        {
          error: 'La URL y el nombre del archivo son obligatorios',
        },
        { status: 400 },
      );
    }

    const attachment = await prisma.attachment.create({
      data: {
        name,
        url,
        activityId: chapterId,
      },
    });

    console.log('========== PDF GUARDADO ==========');
    console.log(attachment);

    return NextResponse.json(attachment);
  } catch (error) {
    console.error('[ATTACHMENT_POST]', error);

    return NextResponse.json(
      {
        error: 'No se pudo guardar el archivo',
      },
      { status: 500 },
    );
  }
}