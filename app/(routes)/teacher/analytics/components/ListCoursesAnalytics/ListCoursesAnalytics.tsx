import { Button } from '@/components/ui/button';
import { ListCoursesAnalyticsProps } from './ListCoursesAnalytics.types';
import { CoursesCardAnalytics } from './CoursesCardAnalytics';

export async function ListCoursesAnalytics(props: ListCoursesAnalyticsProps) {
  const { courses } = props;
  if (courses.length === 0) {
    return <p className="p-10">No tienes cursos creados</p>;
  }
  return (
    <div>
      <div className="my-4 mx-6 border rounded-lg bg-white p-6 flex gap-4">
        <h1 className="text-2xl font-semibold text-slate-900">
          Lista de tus cursos
        </h1>
      </div>
      {courses.map((course) => (
        <div key={course.id}>
          <CoursesCardAnalytics course={course} />
        </div>
      ))}
    </div>
  );
}
