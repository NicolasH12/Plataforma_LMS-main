import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { SubmissionTable } from "../../components/SubmissionTable";
import { QuizAttemptsTable } from "../../components/QuizAttemptsTable";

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

  const activity = await prisma.activity.findFirst({
    where: {
      id: activityId,
      courseId,
    },
  });

  if (!activity) {
    redirect(`/teacher/submissions/${courseId}`);
  }

  // ==========================================
  // TAREA
  // ==========================================

  if (activity.type === "TAREA") {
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

    return (
      <div className="p-8">
        <h1 className="text-3xl font-bold mb-2">
          Entregas de la actividad
        </h1>

        <p className="text-gray-500 mb-8">
          {activity.title}
        </p>

        <SubmissionTable
          submissions={submissions}
        />
      </div>
    );
  }

  // ==========================================
  // QUIZ
  // ==========================================

  if (activity.type === "QUIZ") {
    const enrollments = await prisma.enrollment.findMany({
      where: {
        courseId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: {
        user: {
          name: "asc",
        },
      },
    });

    const attempts = await prisma.quizAttempt.findMany({
      where: {
        activityId,
      },
      select: {
        id: true,
        studentId: true,
        score: true,
        correctCount: true,
        totalQuestions: true,
        totalPoints: true,
        maxPoints: true,
        startedAt: true,
        submittedAt: true,
        durationSeconds: true,
      },
    });

    const attemptsMap = new Map(
      attempts.map((attempt) => [
        attempt.studentId,
        attempt,
      ])
    );

    const students = enrollments.map((enrollment) => {
      const attempt = attemptsMap.get(enrollment.userId);

      return {
        student: enrollment.user,
        completed: !!attempt,
        attempt: attempt ?? null,
      };
    });

    return (
      <div className="p-8">
        <h1 className="text-3xl font-bold mb-2">
          Evaluación del Quiz
        </h1>

        <p className="text-gray-500 mb-8">
          {activity.title}
        </p>

        <QuizAttemptsTable
          students={students}
          maxScore={activity.maxScore}
        />
      </div>
    );
  }

  return (
    <div className="p-8">
      <p>
        Esta actividad no tiene entregas ni evaluación automática.
      </p>
    </div>
  );
}