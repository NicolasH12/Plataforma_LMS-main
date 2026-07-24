import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { SubmissionStatus } from "@/app/generated/prisma";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return new NextResponse("Unauthorized", {
        status: 401,
      });
    }

    const body = await req.json();

    console.log("BODY:", body);

    const {
      activityId,
      fileName,
      fileSize,
      fileType,
      fileUrl,
    } = body;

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

    const submission = await prisma.submission.upsert({
      where: {
        userId_activityId: {
          userId: dbUser.id,
          activityId,
        },
      },

      update: {
        status: SubmissionStatus.ENVIADO,
        fileName,
        fileSize,
        fileType,
        fileUrl,
        submittedAt: new Date(),
      },

      create: {
        userId: dbUser.id,
        activityId,
        status: SubmissionStatus.ENVIADO,
        fileName,
        fileSize,
        fileType,
        fileUrl,
        submittedAt: new Date(),
      },
    });

    console.log("SUBMISSION CREADA");
    console.log(submission);

    return NextResponse.json(submission);
  } catch (error) {
    console.log("ERROR SUBMISSION");
    console.error(error);

    return new NextResponse("Internal Error", {
      status: 500,
    });
  }
}