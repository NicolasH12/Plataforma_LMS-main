import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { Prisma } from "@/app/generated/prisma";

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

    const activity = await prisma.activity.update({
  where: {
    id: chapterId,
  },
  data: {
    ...values,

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
    const { chapterId } = await params;

    if (!userId) {
      return new NextResponse("Unauthorized", {
        status: 401,
      });
    }

    const activity = await prisma.activity.delete({
      where: {
        id: chapterId,
      },
    });

    return NextResponse.json(activity);
  } catch (error) {
    console.error(error);

    return new NextResponse("Internal Error", {
      status: 500,
    });
  }
}