'use client';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Cog, Trash } from 'lucide-react';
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
    try {
      await axios.patch(`/api/course/${courseId}/chapter/${chapter.id}`, {
        isPublished: state,
      });

      toast(state ? 'Trabajo publicado' : 'Trabajo ocultado');
      router.refresh();
    } catch (error) {
      console.log(error);
      toast.error('Ups, algo ha salido mal');
    }
  };

  const onRemoveChapter = async () => {
    axios.delete(`/api/course/${courseId}/chapter/${chapter.id}`);
    router.push(`/teacher/${courseId}`);
    toast('El trabajo se ha eliminado');
  };

  return (
    <div>
      <div className="p-6 bg-white rounded-md">
        <Button
          className="mb-4"
          variant="outline"
          onClick={() => router.push(`/teacher/${courseId}`)}
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a la edicion del curso
        </Button>
      </div>
      <div className=" p-6 mt-6 py-6 bg-white rounded-md flex justify-between items-center">
        <TitleBlock title="Configuración del trabajo" icon={Cog} />

        <div className="gap-2 flex items-center">
          {chapter.isPublished ? (
            <Button variant="outline" onClick={() => onPublish(false)}>
              Ocultar
            </Button>
          ) : (
            <Button onClick={() => onPublish(true)}>Pubilcar</Button>
          )}

          <Button variant="destructive" onClick={onRemoveChapter}>
            <Trash />
          </Button>
        </div>
      </div>
      <ChapterTitleForm courseId={courseId} chapter={chapter} />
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
