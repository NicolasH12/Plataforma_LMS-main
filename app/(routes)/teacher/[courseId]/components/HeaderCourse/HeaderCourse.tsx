'use client';
import { HeaderCourseProps } from './HeaderCourse.type';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Eye, EyeOff, MoveLeft, Trash } from 'lucide-react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { toast } from 'sonner';

export default function HeaderCourse(props: HeaderCourseProps) {
  const { idCourse, isPublished } = props;
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const onPublish = async (state: boolean) => {
    setIsLoading(true);
    try {
      await axios.patch(`/api/course/${idCourse}`, { isPublished: state });
      toast(state ? 'Curso publicado' : 'Curso despublicado');
      router.refresh();
    } catch (error) {
      toast.error('ups, algo salio mal');
    } finally {
      setIsLoading(false);
    }
  };

  const removeCourse = async () => {
    axios.delete(`/api/course/${idCourse}`);
    toast('Curso eliminado correctamente');

    router.push('/teacher');
  };
  return (
    <div>
      <div className="mb-4">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <Button onClick={() => router.push('/teacher')}>
            <MoveLeft />
            Volver a todos los curso
          </Button>

          <div className="gap-2 flex items-center">
            {isPublished ? (
              <Button
                variant={'outline'}
                onClick={() => onPublish(false)}
                disabled={isLoading}
              >
                Despublicar
                <EyeOff />
              </Button>
            ) : (
              <Button disabled={isLoading} onClick={() => onPublish(true)}>
                Publicar
                <Eye />
              </Button>
            )}

            <Button variant={'destructive'} onClick={removeCourse}>
              <Trash />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
