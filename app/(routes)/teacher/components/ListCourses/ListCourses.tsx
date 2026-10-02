import { CourseCard } from './CourseCard';
import { ListCoursesProps } from './ListCourses.type';
export function ListCourses(props: ListCoursesProps) {
  const { courses } = props;
  if (courses.length === 0) {
    return <p className="p-10">No tienes cursos creados</p>;
  }
  return (
    <div className="mx-6 my-4 flex flex-col gap-10 rounded-lg border bg-white p-4">
      {courses.map((course) => (
        <div key={course.id}>
          <CourseCard course={course} />
          <div className="mt-4 w-full border-t border-gray-200" />
        </div>
      ))}
    </div>
  );
}
