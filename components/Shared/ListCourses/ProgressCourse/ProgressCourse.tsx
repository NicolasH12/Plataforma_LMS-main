import { currentUser } from '@clerk/nextjs/server';
import { ProgressCourseProps } from './ProgressCourse.types';
import { getUserProgressByCourse } from '@/actions/getUserProgressByCourse';
import { Progress } from '@/components/ui/progress';
import { formatPrice } from '@/lib/formatPrice';
export async function ProgressCourse(props: ProgressCourseProps) {
  const { courseId, totalChapters, price } = props;
  const user = await currentUser();

  if (!user) {
    return <p className="text-xs mt-2">No haz iniciado sesión</p>;
  }

  const progresCourse = await getUserProgressByCourse(user.id, courseId);

  console.log(progresCourse);

  return (
    <div className="mt-4">
      {totalChapters > 0 && progresCourse > 0 ? (
        <div>
          <Progress value={progresCourse} className="*:bg-violet-300" />
          <p className="text-xs mt-1">{progresCourse}% completado</p>
        </div>
      ) : (
        <h4>{formatPrice(price)}</h4>
      )}
    </div>
  );
}
