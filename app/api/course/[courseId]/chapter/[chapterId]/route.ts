import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { ActivityType } from "@/app/generated/prisma";

export async function PATCH(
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
    const { courseId, chapterId } = await params;

    if (!userId) {
      return new NextResponse("Unauthorized", {
        status: 401,
      });
    }

    const values = await req.json();

    console.log("========== PATCH ACTIVITY ==========");
    console.log("User:", userId);
    console.log("Course:", courseId);
    console.log("Activity:", chapterId);
    console.log("Body:", values);

    // ----------------------------------------
    // VERIFICAR ACTIVIDAD
    // ----------------------------------------

    const activityExists = await prisma.activity.findUnique({
      where: {
        id: chapterId,
      },
    });

    if (!activityExists) {
      return new NextResponse("Activity not found", {
        status: 404,
      });
    }

    // ----------------------------------------
    // VALIDAR TYPE
    // ----------------------------------------

    let activityType: ActivityType | undefined;

    if (values.type !== undefined) {
      if (!Object.values(ActivityType).includes(values.type)) {
        return new NextResponse("Invalid activity type", {
          status: 400,
        });
      }

      activityType = values.type as ActivityType;
    }

    // ----------------------------------------
    // ACTUALIZAR ACTIVIDAD
    // ----------------------------------------

    const activity = await prisma.activity.update({
      where: {
        id: chapterId,
      },

      data: {
        title:
          values.title !== undefined
            ? values.title
            : undefined,

        description:
          values.description !== undefined
            ? values.description
            : undefined,

        taskInstructions:
          values.taskInstructions !== undefined
            ? values.taskInstructions
            : undefined,

        hasTask:
          values.hasTask !== undefined
            ? Boolean(values.hasTask)
            : undefined,

        type: activityType,

        isPublished:
          values.isPublished !== undefined
            ? Boolean(values.isPublished)
            : undefined,

        dueDate:
          values.dueDate !== undefined
            ? values.dueDate
              ? new Date(values.dueDate)
              : null
            : undefined,

        maxScore:
          values.maxScore !== undefined
            ? Number(values.maxScore)
            : undefined,
      },
    });

    console.log("Actividad actualizada:");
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