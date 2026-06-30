import { ChaptersCourseProps } from './ChaptersCourse.types';
import { ChaptersList } from './ChaptersList';

export function ChaptersCourse(props: ChaptersCourseProps) {
  const { activities, courseSlug, chapterCourse, userProgress } = props;
  return (
    <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200 h-fit">
      <h2 className="text-lg font-semibold mb-4 text-gray-800">Capitulos</h2>

      <ChaptersList
        activities={activities}
        courseSlug={courseSlug}
        currentChapter={chapterCourse}
        userProgress={userProgress}
      />
    </div>
  );
}
