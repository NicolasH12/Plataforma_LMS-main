import { GetPurchasedCourses } from '@/actions/getPurcharsedCourses';
import { ListCourses } from '@/components/Shared';

export default async function MyCoursesPage() {
  const courses = await GetPurchasedCourses();
  return (
    <div>
      <ListCourses title="Mis cursos" courses={courses} />
    </div>
  );
}
