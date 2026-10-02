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
  console.log(
  'PDFS DE LA ACTIVIDAD:',
  currentActivity?.attachments,
);
  const VideoUrl = currentActivity?.videoUrl;
  return (
    <div className="p-6 overflow-x-hidden">
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,65%)_minmax(0,1fr)] gap-4 min-w-0">
        <div className="min-w-0">
          <InfoCourse
            infocourse={infoCourse}
            chapterCourseId={chapterCourse}
            userProgress={userProgress}
            purchasedCourse={isPurchasedCourse}
            videoUrl={VideoUrl}
            activity={currentActivity}
            userId={user.id}
          />
        </div>
        <div className="min-w-0">
          <ChaptersCourse
            activities={infoCourse.activities}
            courseSlug={courseSlug}
            chapterCourse={chapterCourse}
            userProgress={userProgress}
          />
        </div>
      </div>
    </div>
  );
}
