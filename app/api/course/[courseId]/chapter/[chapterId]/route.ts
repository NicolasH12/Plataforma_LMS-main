import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function PATCH(
  req: Request,
  {
    params,
  }: {
    params: Promise<{ courseId: string; chapterId: string }>;
  }
) {
  try {
    const { userId } = await auth();
    const { courseId, chapterId } = await params;

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const values = await req.json();

    console.log("========== PATCH ACTIVITY ==========");
    console.log("User:", userId);
    console.log("Course:", courseId);
    console.log("Activity:", chapterId);
    console.log("Body:", values);

    // Verificar que exista la actividad
    const activityExists = await prisma.activity.findUnique({
      where: {
        id: chapterId,
        courseId: courseId,
      },
    });

    if (!activityExists) {
      console.log("No existe la actividad");

      return new NextResponse("Activity not found", {
        status: 404,
      });
    }

    const activity = await prisma.activity.update({
      where: {
        id: chapterId,
        courseId: courseId,
      },
      data: {
        hasTask: values.hasTask,
        dueDate: values.dueDate
          ? new Date(values.dueDate)
          : null,
        maxScore: values.maxScore,
      },
    });

    console.log("Actividad actualizada correctamente");
    console.log(activity);

    return NextResponse.json(activity);
  } catch (error) {
    console.error("========== ERROR PATCH ==========");
    console.error(error);

    return new NextResponse("Internal Error", {
      status: 500,
    });
  }
}

export async function DELETE(
  req: Request,
  {
    params,
  }: {
    params: Promise<{ courseId: string; chapterId: string }>;
  }
) {
  try {
    const { userId } = await auth();
    const { courseId, chapterId } = await params;

    if (!userId) {
      return new NextResponse("Unauthorized", {
        status: 401,
      });
    }

    const activity = await prisma.activity.delete({
      where: {
        id: chapterId,
        courseId: courseId,
      },
    });

    return NextResponse.json(activity);
  } catch (error) {
    console.error("[COURSE_ACTIVITY_DELETE]");
    console.error(error);

    return new NextResponse("Internal Error", {
      status: 500,
    });
  }
}