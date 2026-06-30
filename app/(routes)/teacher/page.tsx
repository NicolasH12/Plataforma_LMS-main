import { currentUser } from '@clerk/nextjs/server';
import Header from './components/Header/Header';
import prisma from '@/lib/prisma';
import { ListCourses } from './components/ListCourses';
import { getOrCreateUser } from '@/lib/user';

export default async function TeacherPage() {
  const user = await currentUser();

  if (!user) {
    return <p>No haz iniciado sesión</p>;
  }

  const dbUser = await getOrCreateUser();

  const Courses = await prisma.course.findMany({
    where: {
      teacherId: dbUser.id,
    },
  });
  return (
    <div>
      <Header />
      <ListCourses courses={Courses} />
    </div>
  );
}
