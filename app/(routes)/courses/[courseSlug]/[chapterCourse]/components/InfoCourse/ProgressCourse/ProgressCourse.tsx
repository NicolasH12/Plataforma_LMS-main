'use client';
import { Progress } from '@/components/ui/progress';
import { ProgressCourseProps } from './ProgressCourse.types';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { useAnalytics } from '@/components/AnalyticsProvider';

export function ProgressCourse(props: ProgressCourseProps) {
  const { userProgress, chapterCourseId, infoCourse } = props;
  const { trackActivityCompleted } = useAnalytics();

  const { id, slug, activities } = infoCourse;

  const totalChapters = activities.length;
  const completedChapters = activities.filter((chapter) =>
    userProgress.some(
      (progress) => progress.activityId === chapter.id && progress.isCompleted,
    ),
  ).length;

  const progressPercentage =
    totalChapters > 0
      ? Math.round((completedChapters / totalChapters) * 100)
      : 0;

  const [isCompleted, setIsCompleted] = useState(false);

  const router = useRouter();

  useEffect(() => {
    const progress = userProgress.find(
      (progress) => progress.activityId === chapterCourseId,
    );
    if (progress) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsCompleted(progress.isCompleted);
    }
  }, [chapterCourseId, userProgress]);

  const handleViewChapter = async (isCompleted: boolean) => {
    try {
      await axios.patch(
        `/api/course/${id}/chapter/${chapterCourseId}/progress`,
        JSON.stringify({ isCompleted }),
      );
      
      if (isCompleted) {
        trackActivityCompleted(chapterCourseId);
        toast('Actividad completada');
      } else {
        toast('Actividad no completada');
      }
      
      if (isCompleted) {
        const currentIndex = activities.findIndex(
          (chapter) => chapter.id === chapterCourseId,
        );
        const nextChapter = activities[currentIndex + 1];

        if (nextChapter) {
          router.push(`/courses/${slug}/${nextChapter.id}`);
        }
      }
      router.refresh();
    } catch (error) {
      console.log(error);
      toast.error('Ups, algo salió mal.');
    }
  };

  return (
    <div>
      <div className="my-4 w-full flex items-center gap-2 flex-col p-2 border rounded-md shadow-md bg-white">
        <span className="text-sm">
          {' '}
          Progreso del curso | {progressPercentage}%
        </span>
        <Progress value={progressPercentage} className="*:bg-violet-300" />
      </div>

      <div className=" my-4 w-full">
        <Button
          className="w-full"
          onClick={() => handleViewChapter(!isCompleted)}
          variant={isCompleted ? 'outline' : 'default'}
        >
          {isCompleted ? 'Marcar como no completada' : 'Marcar como completada'}
        </Button>
      </div>
    </div>
  );
}
