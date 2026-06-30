import { GetHomeCourses } from '@/actions/GetHomeCourses';
import { ExploreCourses } from './components';
import { ListCourses } from '@/components/Shared';

export default async function Home() {
  const listCourses = await GetHomeCourses();
  return (
    <div>
      <ExploreCourses />

      <ListCourses title="Tus cursos" courses={listCourses} />
    </div>
  );
}
