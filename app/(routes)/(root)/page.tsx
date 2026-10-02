import { currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { ExploreCourses } from './components';
import { ListCourses } from '@/components/Shared';
import { GetPurchasedCourses } from '@/actions/getPurcharsedCourses';

export default async function Home() {
  const user = await currentUser();

  if (!user) {
    redirect('/sign-in');
  }

  const listCourses = await GetPurchasedCourses();

  return (
    <div>
      <ExploreCourses />

      <ListCourses title="Tus cursos" courses={listCourses} />
    </div>
  );
}
