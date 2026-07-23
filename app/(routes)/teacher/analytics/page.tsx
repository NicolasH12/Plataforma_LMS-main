import { currentUser } from '@clerk/nextjs/server';
import { ListCoursesAnalytics } from './components';
import { getOrCreateUser } from '@/lib/user';
import prisma from '@/lib/prisma';

export default async function AnalyticsPage() {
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
    <div className="p-6">
      <div>
        <ListCoursesAnalytics courses={Courses} />
      </div>
    </div>
  );
}
