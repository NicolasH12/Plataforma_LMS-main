'use client';

import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  Cog,
  Trash,
  CircleCheck,
  CircleDashed,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { ChapterFormProps } from './ChapterForm.types';
import { TitleBlock } from '../../../components';
import axios from 'axios';
import { toast } from 'sonner';
import { ChapterTitleForm } from './ChapterTitleForm';
import { ChapterVideoForm } from './ChapterVideoForm';
import { ChapterJobForm } from './ChapterJobForm';

export function ChapterForm(props: ChapterFormProps) {
  const { chapter, courseId } = props;

  const router = useRouter();

  if (!chapter) {
    return null;
  }

  const onPublish = async (state: boolean) => {
    console.log('====================================');
    console.log('BOTÓN PUBLICAR PRESIONADO');
    console.log('Estado:', state);
    console.log('Course ID:', courseId);
    console.log('Chapter ID:', chapter.id);
    console.log('Capítulo completo:', chapter);
    console.log('====================================');

    try {
      if (state && !chapter.videoUrl && !chapter.hasTask) {
        console.warn('No tiene video ni tarea.');

        toast.error(
          'Debes agregar un video o crear una tarea antes de publicar.'
        );

        return;
      }

      console.log('Enviando PATCH...');

      const response = await axios.patch(
        `/api/course/${courseId}/chapter/${chapter.id}`,
        {
          isPublished: state,
        }
      );

      console.log('PATCH realizado correctamente');
      console.log('Respuesta del servidor:');
      console.log(response.data);

      toast.success(
        state
          ? 'Capítulo publicado correctamente'
          : 'Capítulo ocultado'
      );

      console.log('Actualizando página...');
      router.refresh();

    } catch (error) {
      console.error('========== ERROR PUBLICAR ==========');
      console.error(error);

      if (axios.isAxiosError(error)) {
        console.error('STATUS:', error.response?.status);
        console.error('DATA:', error.response?.data);
      }

      toast.error('Ups, algo salió mal');
    }
  };

  const onRemoveChapter = async () => {
    console.log('Eliminando capítulo...');
    console.log(chapter.id);

    try {
      await axios.delete(
        `/api/course/${courseId}/chapter/${chapter.id}`
      );

      console.log('Capítulo eliminado');

      toast.success('El capítulo fue eliminado');

      router.push(`/teacher/${courseId}`);
    } catch (error) {
      console.error(error);
      toast.error('No se pudo eliminar el capítulo');
    }
  };

  return (
    <div>
      <div className="p-6 bg-white rounded-md">
        <Button
          className="mb-4"
          variant="outline"
          onClick={() => router.push(`/teacher/${courseId}`)}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver a la edición del curso
        </Button>
      </div>

      <div className="mt-6 p-6 bg-white rounded-md">
        <div className="flex justify-between items-center">
          <TitleBlock
            title="Configuración del capítulo"
            icon={Cog}
          />

          <div className="flex items-center gap-3">

            {chapter.isPublished ? (
              <div className="flex items-center gap-2 text-green-600 text-sm">
                <CircleCheck className="w-5 h-5" />
                Publicado
              </div>
            ) : (
              <div className="flex items-center gap-2 text-yellow-600 text-sm">
                <CircleDashed className="w-5 h-5" />
                Borrador
              </div>
            )}

            {chapter.isPublished ? (
              <Button
                variant="outline"
                onClick={() => onPublish(false)}
              >
                Ocultar
              </Button>
            ) : (
              <Button
                onClick={() => onPublish(true)}
              >
                Publicar
              </Button>
            )}

            <Button
              variant="destructive"
              onClick={onRemoveChapter}
            >
              <Trash className="w-4 h-4" />
            </Button>

          </div>
        </div>
      </div>

      <ChapterTitleForm
        courseId={courseId}
        chapter={chapter}
      />

      <ChapterVideoForm
        courseId={courseId}
        chapterId={chapter.id}
        videoUrl={chapter.videoUrl}
      />

      <ChapterJobForm
        courseId={courseId}
        activity={chapter}
      />
    </div>
  );
}