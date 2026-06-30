import Link from 'next/link';
import { ChaptersListProps } from './ChaptersList.type';
import { Check, Lock } from 'lucide-react';

export function ChaptersList(props: ChaptersListProps) {
  const { activities, courseSlug, currentChapter, userProgress } = props;

  if (!activities) {
    return null;
  }
  return (
    <div className="grid gap-4">
      {activities.map((chapter) => {
        const isCurrent = chapter.id === currentChapter;

        const isCompleted = userProgress?.some(
          (progress) =>
            progress.activityId === chapter.id && progress.isCompleted,
        );
        return (
          <Link
            href={`/courses/${courseSlug}/${chapter.id}`}
            key={chapter.id}
            className={`flex items-center justify-between border-gray-200 rounded-md transition-all duration-300 ${isCurrent ? 'bg-violet-400 text-white' : 'hover:bg-violet-200 hover:shadow-lg'}`}
          >
            <div className="flex items-center gap-2 shadow-md w-full justify-between rounded-md p-2">
              <span>{chapter.title}</span>
              {isCompleted ? (
                <Check className="w-4 h-4 shrink-0" />
              ) : (
                <Lock className="w-4 h-4 shrink-0" />
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
