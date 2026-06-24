'use client';
import { ProgressCourseProps } from './ProgressCourse.types';
import { Progress } from '@/components/ui/progress';
import { formatPrice } from '@/lib/formatPrice';
import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import axios from 'axios';

export function ProgressCourse(props: ProgressCourseProps) {
  const { courseId, totalChapters, price } = props;
  const { user } = useUser();

  const [progressCourse, setProgressCourse] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchProgress = async () => {
      if (!user?.id) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await axios.post('/api/get-user-progress', {
          courseId,
          userId: user.id,
        });

        setProgressCourse(data.progress);
      } catch (error) {
        console.error('Error fetching user progress:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProgress();
  }, [courseId, user?.id]);

  if (!user) {
    return <p className="text-xs mt-2">No haz iniciado sesión</p>;
  }

  if (loading) {
    return <p className="text-xs mt-2">Cargando proceso...</p>;
  }

  return (
    <div className="mt-4">
      {totalChapters > 0 && progressCourse > 0 ? (
        <div>
          <Progress value={progressCourse} className="*:bg-violet-300" />
          <p className="text-xs mt-1">{progressCourse}% completado</p>
        </div>
      ) : (
        <h4>{formatPrice(price)}</h4>
      )}
    </div>
  );
}
