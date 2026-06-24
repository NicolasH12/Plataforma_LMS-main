'use client';
import {
  GripVertical,
  ListCheck,
  Loader2,
  Pencil,
  PlusCircle,
} from 'lucide-react';
import { TitleBlock } from '../TitleBlock';
import { ChapterBlocksProps } from './ChapterBlock.type';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { FormChapterName } from './FormChapterName';
import {
  DragDropContext,
  Droppable,
  DropResult,
  Draggable,
} from '@hello-pangea/dnd';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { toast } from 'sonner';

export function ChaptersBlock(props: ChapterBlocksProps) {
  const { idCourse, chapters } = props;
  const [chapterList, setChapterList] = useState(chapters ?? []);
  const [showInputChapter, setShowInputChapter] = useState(false);
  const [isUpdated, setIsUpdated] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setChapterList(chapters ?? []);
  }, [chapters]);

  const onEditChapter = (chapterId: string) => {
    router.push(`/teacher/${idCourse}/${chapterId}`);
  };
  const ondragend = (result: DropResult) => {
    if (!result.destination) return;
    const items = Array.from(chapterList);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setChapterList(items);

    const blukUpdate = items.map((chapter, index) => ({
      id: chapter.id,
      position: index,
    }));

    onReorder(blukUpdate);
  };

  const onReorder = async (updateData: { id: string; position: number }[]) => {
    try {
      setIsUpdated(true);
      await axios.put(`/api/course/${idCourse}/chapter/reorder`, {
        list: updateData,
      });
      toast('Order actualizado 🎉');
      router.refresh();
    } catch {
      toast.error('Ups, algo ha ido mal');
    } finally {
      setIsUpdated(false);
    }
  };

  return (
    <div className="p-6 bg-white rounded-md h-fit relative">
      <TitleBlock title="Capitulos del curso" icon={ListCheck} />
      <div className="flex gap-2 items-center justify-between mb-3">
        <p>Capitulos completos</p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowInputChapter(true)}
        >
          <PlusCircle className="w-4 h-4" />
          Crear Capitulo
        </Button>
      </div>

      {showInputChapter && (
        <FormChapterName
          setShowInputChapter={setShowInputChapter}
          idCourse={idCourse}
        />
      )}

      {isUpdated && (
        <div className="absolute top-0 right-0 flex items-center justify-center w-full h-full bg-slate-500/20">
          <Loader2 className="w-6 h-6 animate-spin text-violet-500" />
        </div>
      )}
      <DragDropContext onDragEnd={ondragend}>
        <Droppable droppableId="chapters">
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="flex flex-col gap-2"
            >
              {chapterList?.map((chapter, index) => (
                <Draggable
                  key={chapter.id}
                  draggableId={chapter.id}
                  index={index}
                >
                  {(provided) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      className="flex gap-2 items-center bg-slate-100 rounded-md py-2 px-4 text-sm justify-between"
                    >
                      <div className="flex gap-2 items-center ">
                        <GripVertical className="w-4 h-4 text-gray-500" />
                        <p>{chapter.title}</p>
                      </div>

                      <div className="flex gap-2 items-center px-2 py-1">
                        {chapter.ispublished ? (
                          <p className="px-2 py-1 text-emerald-600">
                            Publicado
                          </p>
                        ) : (
                          <p className=" px-2 py-1 text-gray-700">
                            Sin publicar
                          </p>
                        )}

                        <div
                          className="cursor-pointer"
                          onClick={() => onEditChapter(chapter.id)}
                        >
                          <Pencil className="w-4 h-4 text-gray-500" />
                        </div>
                      </div>
                    </div>
                  )}
                </Draggable>
              ))}

              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  );
}
