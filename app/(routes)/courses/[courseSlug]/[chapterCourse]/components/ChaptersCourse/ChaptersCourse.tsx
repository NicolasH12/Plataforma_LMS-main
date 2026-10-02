import { ChaptersCourseProps } from './ChaptersCourse.types';
import { ChaptersList } from './ChaptersList';

export function ChaptersCourse(props: ChaptersCourseProps) {
  const { activities, courseSlug, chapterCourse, userProgress } = props;
  return (
    <div className="bg-card p-4 rounded-lg shadow-md border border-border h-fit">
      <h2 className="text-lg font-semibold mb-4 text-foreground">Capitulos</h2>

      <ChaptersList
        activities={activities}
        courseSlug={courseSlug}
        currentChapter={chapterCourse}
        userProgress={userProgress}
      />
    </div>
  );
}
