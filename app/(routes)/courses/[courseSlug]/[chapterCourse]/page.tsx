import { getCourseBySlug } from '@/actions/GetCourseBySlug';
import { getIsPurchasedCourse } from '@/actions/getPurchasedCourse';
import { getUserProgress } from '@/actions/getUserProgress';
import { currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import InfoCourse from './components/InfoCourse/InfoCourse';
import { ChaptersCourse } from './components';

export default async function CharpterCoursePage({
  params,
}: {
  params: { courseSlug: string; chapterCourse: string };
}) {
  const { courseSlug, chapterCourse } = await params;

  const user = await currentUser();

  if (!user) {
    return redirect('/sign-in');
  }

  const infoCourse = await getCourseBySlug(courseSlug);
  const userProgress = await getUserProgress();

  if (!infoCourse) {
    return redirect(`/courses/${courseSlug}`);
  }

  const isPurchasedCourse = await getIsPurchasedCourse(infoCourse.id, user.id);

  const currentActivity = infoCourse.activities.find(
  (activity) => activity.id === chapterCourse,
);
const VideoUrl = currentActivity?.videoUrl;
  return (
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-[65%_1fr] gap-4">
        <InfoCourse
          infocourse={infoCourse}
          chapterCourseId={chapterCourse}
          userProgress={userProgress}
          purchasedCourse={isPurchasedCourse}
          videoUrl={VideoUrl}
          activity={currentActivity}
          userId={user.id}
        />
        <ChaptersCourse
          activities={infoCourse.activities}
          courseSlug={courseSlug}
          chapterCourse={chapterCourse}
          userProgress={userProgress}
        />
      </div>
    </div>
  );
}
