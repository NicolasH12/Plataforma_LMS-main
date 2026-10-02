'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { CourseCardAnalyticsProps } from './CourseCardAnalyticsProps.types';

export function CoursesCardAnalytics(props: CourseCardAnalyticsProps) {
  const { course } = props;
  const router = useRouter();

  return (
    <div className="mx-6 flex justify-between gap-4 rounded-lg border bg-white p-3">
      <p className="text-lg font-medium text-slate-700">{course.title}</p>
      <Button onClick={() => router.push(`/teacher/analytics/${course.id}`)}>
        Ver analítica
      </Button>
    </div>
  );
}
