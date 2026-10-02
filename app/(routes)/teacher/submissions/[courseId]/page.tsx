import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface PageProps {
  params: Promise<{
    courseId: string;
  }>;
}

export default async function CourseSubmissionsPage({
  params,
}: PageProps) {
  const { userId } = await auth();

  if (!userId) {
    return redirect("/");
  }

  const { courseId } = await params;

  const user = await prisma.user.findUnique({
    where: {
      clerkId: userId,
    },
  });

  if (!user) {
    return redirect("/");
  }

  const course = await prisma.course.findFirst({
    where: {
      id: courseId,
      teacherId: user.id,
    },
  });

  if (!course) {
    return redirect("/teacher/submissions");
  }

const activities = await prisma.activity.findMany({
      where: {
        courseId,
        OR: [
          {
            hasTask: true,
          },
          {
            type: 'QUIZ',
          },
        ],
      },
      orderBy: {
        position: 'asc',
      },
    });
  return (
    <div className="p-8">

      <h1 className="text-3xl font-bold mb-2">
        {course.title}
      </h1>

      <p className="text-gray-500 mb-8">
        Entregas y evaluaciones de las actividades
      </p>

      <div className="space-y-5">

        {activities.map((activity) => (
          <div
            key={activity.id}
            className="border rounded-xl p-5 shadow-sm bg-white flex items-center justify-between"
          >
            <div>
              <h2 className="font-semibold text-lg">
                {activity.title}
              </h2>

              <p className="text-sm text-gray-500">
              {activity.type === 'QUIZ' ? 'Quiz' : 'Tarea'} · Puntaje máximo:{' '}
              {activity.maxScore ?? 0}
            </p>
            </div>

            <Link
              href={`/teacher/submissions/${course.id}/${activity.id}`}
            >
              <Button>
                Ver entregas
              </Button>
            </Link>

          </div>
        ))}

        {activities.length === 0 && (
          <div className="border rounded-lg p-8 text-center text-gray-500">
            Este curso todavía no tiene actividades con tareas.
          </div>
        )}

      </div>

    </div>
  );
}