import prisma from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import HeaderCourse from './components/HeaderCourse/HeaderCourse';
import {
  ChaptersBlock,
  CourseForm,
  CourseImage,
  AddStudentsComponent,
} from './components';

export default async function CoursePage({
  params,
}: {
  params: { courseId: string };
}) {
  const { courseId } = await params;
  const { userId } = await auth();

  if (!userId) {
    return <p>No tienes permiso para ver este curso.</p>;
  }

  const dbUser = await prisma.user.findUnique({
    where: { clerkId: userId },
  });

  if (!dbUser) {
    return <p>Usuario no encontrado.</p>;
  }

  const course = await prisma.course.findUnique({
    where: {
      id: courseId,
      teacherId: dbUser.id,
    },
    include: {
      activities: {
        orderBy: {
          position: 'asc',
        },
      },
    },
  });

  if (!course) {
    return <p>Este curso no existe</p>;
  }

  return (
    <div className="m-6">
      <HeaderCourse idCourse={course.id} isPublished={course.isPublished} />
      <CourseForm course={course} />

      <div className="grid grid-cols-1 gap-4 my-4">
        <CourseImage idCourse={course.id} imageCourse={course.imageUrl} />
      </div>
      <ChaptersBlock idCourse={course.id} chapters={course.activities} />
      
      <div className="my-6">
        <AddStudentsComponent courseId={course.id} />
      </div>
    </div>
  );
}
