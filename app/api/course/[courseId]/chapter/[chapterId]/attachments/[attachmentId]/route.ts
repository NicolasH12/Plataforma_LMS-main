import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

interface RouteParams {
  params: Promise<{
    courseId: string;
    chapterId: string;
    attachmentId: string;
  }>;
}

export async function DELETE(
  req: Request,
  { params }: RouteParams
) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      );
    }

    const {
      courseId,
      chapterId,
      attachmentId,
    } = await params;

    const teacher = await prisma.user.findUnique({
      where: {
        clerkId: userId,
      },
    });

    if (!teacher) {
      return NextResponse.json(
        { error: "Usuario no encontrado" },
        { status: 404 }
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
        { error: "No tienes permiso" },
        { status: 403 }
      );
    }

    const attachment = await prisma.attachment.findFirst({
      where: {
        id: attachmentId,
        activityId: chapterId,
      },
    });

    if (!attachment) {
      return NextResponse.json(
        { error: "Archivo no encontrado" },
        { status: 404 }
      );
    }

    await prisma.attachment.delete({
      where: {
        id: attachment.id,
      },
    });

    return NextResponse.json({
      message: "Archivo eliminado correctamente",
    });
  } catch (error) {
    console.error("[ATTACHMENT_DELETE]", error);

    return NextResponse.json(
      {
        error: "No se pudo eliminar el archivo",
      },
      { status: 500 }
    );
  }
}