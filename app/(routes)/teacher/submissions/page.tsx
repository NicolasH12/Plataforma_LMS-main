import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { CourseCard } from "./components/CourseCard";

export default async function TeacherSubmissionsPage() {
  const { userId } = await auth();

  if (!userId) {
    return redirect("/");
  }

  // Buscar el usuario de la BD
  const user = await prisma.user.findUnique({
    where: {
      clerkId: userId,
    },
  });

  if (!user) {
    return redirect("/");
  }

  // Buscar únicamente los cursos del profesor
  const courses = await prisma.course.findMany({
    where: {
      teacherId: user.id,
    },
    include: {
      activities: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="p-8">

      <h1 className="text-3xl font-bold mb-8">
        Entregas de actividades
      </h1>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

        {courses.map((course) => (
          <CourseCard
            key={course.id}
            course={course}
          />
        ))}

      </div>

    </div>
  );
}