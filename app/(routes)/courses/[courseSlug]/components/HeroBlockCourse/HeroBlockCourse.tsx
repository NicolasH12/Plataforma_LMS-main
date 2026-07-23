'use client';
import { useRouter } from 'next/navigation';
import { HeroBlockCourseProps } from './HeroBlockCourse.types';
import { useState } from 'react';
import { IconBadge } from '@/components/Shared/IconBadge';
import { Calendar, ChartNoAxesColumn, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import axios from 'axios';
import { toast } from 'sonner';

export function HeroBlockCourse(props: HeroBlockCourseProps) {
  const { course, purcharseCourse } = props;

  const {
    title,
    id,
    description,
    level,
    imageUrl,
    updatedAt,
    slug,
    activities,
  } = course;

  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);

  // Obtiene el primer capítulo publicado
  const firstActivity = activities.length > 0 ? activities[0] : null;

  const enrollCourse = async () => {
    setIsLoading(true);

    try {
      await axios.post(`/api/course/${id}/enroll`);

      toast.success('Inscripción exitosa');

      if (!firstActivity) {
        toast.info(
          'El profesor aún no ha publicado ningún capítulo.'
        );
        return;
      }

      router.push(`/courses/${slug}/${firstActivity.id}`);
    } catch (error) {
      console.error(error);
      toast.error('Error al inscribirse');
    } finally {
      setIsLoading(false);
    }
  };

  const redirectToCourse = () => {
    if (!firstActivity) {
      toast.info(
        'Este curso todavía no tiene capítulos publicados.'
      );
      return;
    }

    router.push(`/courses/${slug}/${firstActivity.id}`);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
      <div>

        <h2 className="text-3xl font-semibold">
          {title}
        </h2>

        <p className="text-balance mt-2">
          {description}
        </p>

        <div className="flex flex-col gap-3 mt-5 text-gray-600">
          <IconBadge
            icon={Timer}
            text="7h"
          />

          <IconBadge
            icon={Calendar}
            text={`Última actualización: ${new Date(
              updatedAt
            ).toLocaleDateString('es-ES')}`}
          />

          <IconBadge
            icon={ChartNoAxesColumn}
            text={level || ''}
          />
        </div>

        {activities.length === 0 && (
          <p className="mt-4 text-sm text-amber-600 font-medium">
            Este curso todavía no tiene capítulos publicados.
          </p>
        )}

        {purcharseCourse ? (
          <Button
            onClick={redirectToCourse}
            className="mt-6 hover:bg-violet-400 text-white font-semibold"
            disabled={isLoading || !firstActivity}
          >
            Ver curso
          </Button>
        ) : (
          <Button
            onClick={enrollCourse}
            className="mt-6 hover:bg-violet-400 text-white font-semibold"
            disabled={isLoading}
          >
            Inscribirse ahora
          </Button>
        )}

      </div>

      <Image
        src={imageUrl || '/defaultImg.png'}
        alt={title}
        width={500}
        height={400}
        className="rounded-md"
      />
    </div>
  );
}