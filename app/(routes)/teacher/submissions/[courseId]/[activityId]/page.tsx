import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { SubmissionTable } from "../../components/SubmissionTable";

interface PageProps {
  params: Promise<{
    courseId: string;
    activityId: string;
  }>;
}

export default async function ActivitySubmissionsPage({
  params,
}: PageProps) {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  const { courseId, activityId } = await params;

  const teacher = await prisma.user.findUnique({
    where: {
      clerkId: userId,
    },
  });

  if (!teacher) {
    redirect("/");
  }

  const course = await prisma.course.findFirst({
    where: {
      id: courseId,
      teacherId: teacher.id,
    },
  });

  if (!course) {
    redirect("/teacher/submissions");
  }

  const submissions = await prisma.submission.findMany({
    where: {
      activityId,
    },
    include: {
      user: true,
      activity: true,
    },
    orderBy: {
      submittedAt: "desc",
    },
  });

  console.log(submissions);

return (
  <div className="p-8">

    <h1 className="text-3xl font-bold mb-8">
      Entregas de la actividad
    </h1>

    <SubmissionTable
      submissions={submissions}
    />

  </div>
);
}