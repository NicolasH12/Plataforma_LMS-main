import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { SubmissionStatus } from "@/app/generated/prisma";

interface Params {
  params: Promise<{
    submissionId: string;
  }>;
}

export async function PATCH(
  req: Request,
  { params }: Params
) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return new NextResponse("Unauthorized", {
        status: 401,
      });
    }

    const dbUser = await prisma.user.findUnique({
      where: {
        clerkId: userId,
      },
    });

    if (!dbUser) {
      return new NextResponse("User not found", {
        status: 404,
      });
    }

    const { submissionId } = await params;

    const body = await req.json();

    const {
      score,
      feedback,
    } = body;

    // Buscar la entrega
    const submission = await prisma.submission.findUnique({
      where: {
        id: submissionId,
      },
      include: {
        activity: {
          include: {
            course: true,
          },
        },
      },
    });

    if (!submission) {
      return new NextResponse("Submission not found", {
        status: 404,
      });
    }

    // Verificar que el profesor sea dueño del curso
    if (
      submission.activity.course.teacherId !== dbUser.id
    ) {
      return new NextResponse("Forbidden", {
        status: 403,
      });
    }

    const updatedSubmission =
      await prisma.submission.update({
        where: {
          id: submissionId,
        },
        data: {
          score,
          feedback,
          status: SubmissionStatus.CALIFICADO,
          gradedAt: new Date(),
          gradedBy: dbUser.id,
        },
      });

    return NextResponse.json(updatedSubmission);

  } catch (error) {

    console.log(error);

    return new NextResponse(
      "Internal Server Error",
      {
        status: 500,
      }
    );

  }
}