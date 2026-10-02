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
import { ChapterQuizForm } from './ChapterQuizForm';
import { ChapterPdfForm } from './ChapterPdfForm/ChapterPdfForm';

export function ChapterForm(props: ChapterFormProps) {
  const { chapter, courseId } = props;
  const router = useRouter();

  if (!chapter) {
    return null;
  }

  const onPublish = async (state: boolean) => {
    try {
      if (state) {
        // ✅ Se añade la verificación de PDFs adjuntos
        const canPublish =
          chapter.type === 'QUIZ' ||
          !!chapter.videoUrl ||
          chapter.hasTask ||
          (chapter.attachments && chapter.attachments.length > 0);

        if (!canPublish) {
          toast.error(
            'Debes agregar un video, subir un documento PDF, crear una tarea o configurar un quiz antes de publicar.'
          );
          return;
        }
      }

      await axios.patch(
        `/api/course/${courseId}/chapter/${chapter.id}`,
        {
          isPublished: state,
        }
      );

      toast.success(
        state
          ? 'Capítulo publicado correctamente'
          : 'Capítulo ocultado'
      );

      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error('Ups, algo salió mal');
    }
  };

  const onRemoveChapter = async () => {
    try {
      await axios.delete(
        `/api/course/${courseId}/chapter/${chapter.id}`
      );

      toast.success('El capítulo fue eliminado');
      router.push(`/teacher/${courseId}`);
    } catch (error) {
      console.error(error);
      toast.error('No se pudo eliminar el capítulo');
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-6 bg-white rounded-md border shadow-sm">
        <Button
          variant="outline"
          onClick={() => router.push(`/teacher/${courseId}`)}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver a la edición del curso
        </Button>
      </div>

      <div className="p-6 bg-white rounded-md border shadow-sm">
        <div className="flex justify-between items-center">
          <TitleBlock
            title="Configuración del capítulo"
            icon={Cog}
          />

          <div className="flex items-center gap-3">
            {chapter.isPublished ? (
              <div className="flex items-center gap-2 text-green-600 text-sm font-medium">
                <CircleCheck className="w-5 h-5" />
                Publicado
              </div>
            ) : (
              <div className="flex items-center gap-2 text-yellow-600 text-sm font-medium">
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
              <Button onClick={() => onPublish(true)}>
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

      {/* Formulario de Título */}
      <ChapterTitleForm
        courseId={courseId}
        chapter={chapter}
      />

      {/* Formulario de Video */}
      <ChapterVideoForm
        courseId={courseId}
        chapterId={chapter.id}
        videoUrl={chapter.videoUrl}
      />

      {/* ✅ Formulario de PDF configurado con props */}
     <ChapterPdfForm
        courseId={courseId}
        chapterId={chapter.id}
        initialAttachments={
          chapter.attachments || []
        }
      />

      {/* Formulario según tipo de actividad */}
      {chapter.type === 'QUIZ' ? (
        <ChapterQuizForm
          courseId={courseId}
          activity={chapter}
        />
      ) : (
        <ChapterJobForm
          courseId={courseId}
          activity={chapter}
        />
      )}
    </div>
  );
}