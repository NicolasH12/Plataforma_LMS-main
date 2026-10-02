import { getCourseBySlug } from '@/actions/GetCourseBySlug';
import { BreadCrumbCourse, CourseContent, HeroBlockCourse } from './components';
import { redirect } from 'next/navigation';
import { getPurchaseCourseById } from '@/actions/getPurchaseCourseById';
import { currentUser } from '@clerk/nextjs/server';

export default async function CoursePage({
  params,
}: {
  params: Promise<{ courseSlug: string }>;
}) {
  const { courseSlug } = await params;

  const infoCourse = await getCourseBySlug(courseSlug);

  if (!infoCourse) {
    redirect('/');
  }
  const { title, teacherId, id } = infoCourse;

  const user = await currentUser();

  if (!user) {
    redirect('/');
  }

  const purchaseCourse = await getPurchaseCourseById(user.id, id);
  return (
    <div className="max-w-6xl mx-auto overflow-x-hidden min-w-0">
      <div className="my-4 mx-6 border rounded-lg bg-white p-6 min-w-0">
        <BreadCrumbCourse title={title} />
        <HeroBlockCourse course={infoCourse} purcharseCourse={purchaseCourse} />
      </div>
      <div className="my-4 mx-6 border rounded-lg bg-white  p-6">
        <CourseContent activities={infoCourse.activities} />
      </div>
    </div>
  );
}
