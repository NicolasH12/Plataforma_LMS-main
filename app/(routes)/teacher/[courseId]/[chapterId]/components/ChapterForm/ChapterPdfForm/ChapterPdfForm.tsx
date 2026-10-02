'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { UploadDropzone } from '@uploadthing/react';
import { OurFileRouter } from '@/app/api/uploadthing/core';
import { FileText, Trash2, Loader2, PlusCircle, Paperclip } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import axios from 'axios';
import { Attachment, ChapterPdfFormProps } from './ChapterPdfForm.types';

export function ChapterPdfForm({
  courseId,
  chapterId,
  initialAttachments,
}: ChapterPdfFormProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const router = useRouter();

  const toggleEdit = () => setIsEditing((prev) => !prev);

  const onDelete = async (attachmentId: string) => {
    try {
      setDeletingId(attachmentId);
      await axios.delete(
        `/api/course/${courseId}/chapter/${chapterId}/attachments/${attachmentId}`
      );
      toast.success('Archivo eliminado correctamente');
      router.refresh();
    } catch {
      toast.error('Error al eliminar el archivo');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mt-6 border bg-slate-100 rounded-md p-4">
      <div className="font-medium flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Paperclip className="w-5 h-5 text-slate-700" />
          <span>Documentos PDF adjuntos</span>
        </div>
        <Button onClick={toggleEdit} variant="ghost" size="sm">
          {isEditing && <>Cancelar</>}
          {!isEditing && (
            <>
              <PlusCircle className="h-4 w-4 mr-2" />
              Agregar un PDF
            </>
          )}
        </Button>
      </div>

      {!isEditing && (
        <>
          {initialAttachments.length === 0 ? (
            <p className="text-sm text-slate-500 italic mt-2">
              No hay documentos PDF adjuntos en este capítulo.
            </p>
          ) : (
            <div className="space-y-2 mt-3">
              {initialAttachments.map((file: Attachment) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between p-3 w-full bg-sky-100 border-sky-200 border text-sky-700 rounded-md"
                >
                  <div className="flex items-center gap-2 truncate">
                    <FileText className="h-4 w-4 flex-shrink-0" />
                    <p className="text-xs truncate font-medium">{file.name}</p>
                  </div>
                  <button
                    onClick={() => onDelete(file.id)}
                    disabled={deletingId === file.id}
                    className="ml-auto hover:opacity-75 transition"
                  >
                    {deletingId === file.id ? (
                      <Loader2 className="h-4 w-4 animate-spin text-slate-500" />
                    ) : (
                      <Trash2 className="h-4 w-4 text-rose-500" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {isEditing && (
        <div className="mt-4">
          <UploadDropzone<OurFileRouter, 'pdfUploader'>
            endpoint="pdfUploader"
            onClientUploadComplete={async (res) => {
              try {
                const file = res?.[0];
                if (file) {
                  await axios.post(
                    `/api/course/${courseId}/chapter/${chapterId}/attachments`,
                    {
                      url: file.url,
                      name: file.name,
                    }
                  );
                  toast.success('PDF subido y guardado con éxito');
                  toggleEdit();
                  router.refresh();
                }
              } catch {
                toast.error('Error al asociar el PDF con el capítulo');
              }
            }}
            onUploadError={(error: Error) => {
              toast.error(`Error al subir: ${error.message}`);
            }}
          />
        </div>
      )}
    </div>
  );
}