import { currentUser } from '@clerk/nextjs/server';
import Header from './components/Header/Header';
import prisma from '@/lib/prisma';
import { ListCourses } from './components/ListCourses';

export default async function TeacherPage() {
  const user = await currentUser();

  if (!user) {
    return <p>No haz iniciado sesión</p>;
  }

  const Courses = await prisma.course.findMany({
    where: {
      userId: user.id,
    },
  });
  return (
    <div>
      <Header />
      <ListCourses courses={Courses} />
    </div>
  );
}
