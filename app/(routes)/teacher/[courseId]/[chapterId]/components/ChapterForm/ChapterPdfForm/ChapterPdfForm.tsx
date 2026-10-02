'use client';

import { useState } from 'react';
import axios from 'axios';
import {
  CheckCircle2,
  FileText,
  Loader2,
  Trash2,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';

import { UploadDropzone } from '@/lib/uploadthing';
import type { OurFileRouter } from '@/app/api/uploadthing/core';

interface Attachment {
  id: string;
  name: string;
  url: string;
}

interface ChapterPdfFormProps {
  courseId: string;
  chapterId: string;
  initialAttachments?: Attachment[];
}

export const ChapterPdfForm = ({
  courseId,
  chapterId,
  initialAttachments = [],
}: ChapterPdfFormProps) => {
  const [attachments, setAttachments] =
    useState<Attachment[]>(initialAttachments);

  const [isUploading, setIsUploading] = useState(false);

  const [uploadedFileName, setUploadedFileName] =
    useState<string | null>(null);

  const [uploadSuccess, setUploadSuccess] =
    useState(false);

  const [uploadError, setUploadError] =
    useState(false);

  const [deletingId, setDeletingId] =
    useState<string | null>(null);

  // ==========================================
  // CUANDO COMIENZA LA SUBIDA
  // ==========================================
  const handleUploadBegin = ({
    file,
  }: {
    file: string;
  }) => {
    console.log('========== UPLOAD BEGIN ==========');
    console.log('Archivo:', file);

    setIsUploading(true);
    setUploadedFileName(file);
    setUploadSuccess(false);
    setUploadError(false);
  };

  // ==========================================
  // CUANDO TERMINA LA SUBIDA
  // ==========================================
  const handleUploadComplete = async (
    res: any[],
  ) => {
    console.log('========== UPLOAD COMPLETE ==========');
    console.log('Respuesta:', res);

    if (!res || res.length === 0) {
      console.error(
        'UploadThing no devolvió archivos',
      );

      setIsUploading(false);
      setUploadError(true);

      toast.error(
        'No se pudo obtener el archivo subido',
      );

      return;
    }

    const file = res[0];

    try {
      console.log('Archivo recibido:', file);

      const fileUrl = file.ufsUrl;

      console.log(
        'URL del archivo:',
        fileUrl,
      );

      console.log(
        'Nombre:',
        file.name,
      );

      // ==========================================
      // GUARDAR EL PDF EN LA BASE DE DATOS
      // ==========================================
      const response = await axios.post(
        `/api/course/${courseId}/chapter/${chapterId}/attachments`,
        {
          url: fileUrl,
          name: file.name,
        },
      );

      console.log(
        '========== PDF GUARDADO EN BD ==========',
      );

      console.log(response.data);

      const newAttachment =
        response.data;

      // Agregar el nuevo PDF a la lista
      setAttachments((prev) => [
        ...prev,
        newAttachment,
      ]);

      setIsUploading(false);
      setUploadSuccess(true);
      setUploadError(false);

      toast.success(
        'PDF subido correctamente',
      );

      // Quitar mensaje después de 4 segundos
      setTimeout(() => {
        setUploadSuccess(false);
        setUploadedFileName(null);
      }, 4000);
    } catch (error) {
      console.error(
        '========== ERROR GUARDANDO PDF ==========',
      );

      console.error(error);

      setIsUploading(false);
      setUploadError(true);

      toast.error(
        'No se pudo guardar el PDF',
      );

      setTimeout(() => {
        setUploadError(false);
      }, 4000);
    }
  };

  // ==========================================
  // ERROR DURANTE LA SUBIDA
  // ==========================================
  const handleUploadError = (
    error: Error,
  ) => {
    console.error(
      '========== UPLOAD ERROR ==========',
    );

    console.error(error);

    setIsUploading(false);
    setUploadError(true);

    toast.error(
      `Error al subir el PDF: ${error.message}`,
    );

    setTimeout(() => {
      setUploadError(false);
      setUploadedFileName(null);
    }, 4000);
  };

  // ==========================================
  // ELIMINAR PDF
  // ==========================================
  const handleDelete = async (
    attachmentId: string,
  ) => {
    try {
      setDeletingId(attachmentId);

      await axios.delete(
        `/api/course/${courseId}/chapter/${chapterId}/attachments/${attachmentId}`,
      );

      setAttachments((prev) =>
        prev.filter(
          (attachment) =>
            attachment.id !== attachmentId,
        ),
      );

      toast.success(
        'PDF eliminado correctamente',
      );
    } catch (error) {
      console.error(
        'Error eliminando PDF:',
        error,
      );

      toast.error(
        'No se pudo eliminar el PDF',
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">

      {/* ==========================================
          ZONA DE SUBIDA
      ========================================== */}
      <div className="rounded-xl border border-green-200 bg-green-50/60 p-5">

        <div className="mb-4">
          <div className="flex items-center gap-3">

            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-100">
              <FileText className="h-5 w-5 text-green-700" />
            </div>

            <div>
              <h3 className="font-semibold text-green-900">
                Material en PDF
              </h3>

              <p className="text-sm text-green-700">
                Sube documentos para que los estudiantes puedan consultarlos.
              </p>
            </div>

          </div>
        </div>

        {/* ==========================================
            SUBIENDO
        ========================================== */}
        {isUploading && (
          <div className="mb-4 overflow-hidden rounded-lg border border-green-300 bg-white">

            <div className="flex items-center gap-4 p-4">

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-100">
                <Loader2 className="h-5 w-5 animate-spin text-green-600" />
              </div>

              <div className="min-w-0">

                <p className="font-medium text-green-900">
                  Subiendo archivo...
                </p>

                {uploadedFileName && (
                  <p className="mt-1 truncate text-sm text-green-700">
                    {uploadedFileName}
                  </p>
                )}

              </div>

            </div>

            <div className="h-1 w-full bg-green-100">
              <div className="h-1 w-2/3 animate-pulse rounded-r-full bg-green-500" />
            </div>

          </div>
        )}

        {/* ==========================================
            SUBIDA EXITOSA
        ========================================== */}
        {uploadSuccess && !isUploading && (
          <div className="mb-4 flex items-center gap-3 rounded-lg border border-green-300 bg-green-100 p-4">

            <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" />

            <div className="min-w-0">

              <p className="font-medium text-green-900">
                PDF subido correctamente
              </p>

              {uploadedFileName && (
                <p className="truncate text-sm text-green-700">
                  {uploadedFileName}
                </p>
              )}

            </div>

          </div>
        )}

        {/* ==========================================
            ERROR
        ========================================== */}
        {uploadError && !isUploading && (
          <div className="mb-4 flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4">

            <XCircle className="h-5 w-5 shrink-0 text-red-600" />

            <div>

              <p className="font-medium text-red-900">
                No se pudo subir el PDF
              </p>

              <p className="text-sm text-red-700">
                Intenta nuevamente.
              </p>

            </div>

          </div>
        )}

        {/* ==========================================
            UPLOADTHING
        ========================================== */}
        <div
          className="
            overflow-hidden
            rounded-xl
            border-2
            border-dashed
            border-green-300
            bg-white
            transition-colors
            hover:border-green-400
          "
        >

          <UploadDropzone<
            OurFileRouter,
            'pdfUploader'
          >
            endpoint="pdfUploader"

            config={{
              mode: 'auto',
            }}

            onChange={(files) => {
              console.log(
                '========== ARCHIVO SELECCIONADO =========='
              );

              console.log(files);
            }}

            onUploadBegin={
              handleUploadBegin
            }

            onClientUploadComplete={
              handleUploadComplete
            }

            onUploadError={
              handleUploadError
            }

            appearance={{
              container:
                'w-full border-0 bg-transparent px-6 py-8',

              uploadIcon:
                'text-green-600',

              label:
                'text-green-800 hover:text-green-900',

              allowedContent:
                'text-green-600',

              button:
                'bg-green-600 text-white hover:bg-green-700',
            }}
          />

        </div>

        {/* ==========================================
            LÍMITE DEL ARCHIVO
        ========================================== */}
        <p className="mt-3 text-center text-xs text-green-700">
          Solo archivos PDF • Tamaño máximo: 30 MB
        </p>

      </div>

      {/* ==========================================
          ARCHIVOS ADJUNTOS
      ========================================== */}
      {attachments.length > 0 && (
        <div className="rounded-xl border border-green-200 bg-white">

          <div className="border-b border-green-100 bg-green-50 px-5 py-4">

            <div className="flex items-center gap-2">

              <FileText className="h-5 w-5 text-green-700" />

              <div>

                <h3 className="font-semibold text-green-900">
                  Archivos adjuntos
                </h3>

                <p className="text-sm text-green-700">
                  {attachments.length === 1
                    ? '1 archivo PDF'
                    : `${attachments.length} archivos PDF`}
                </p>

              </div>

            </div>

          </div>

          <div className="divide-y divide-green-100">

            {attachments.map(
              (attachment) => (
                <div
                  key={attachment.id}
                  className="
                    flex
                    items-center
                    justify-between
                    gap-4
                    px-5
                    py-6
                    transition-colors
                    hover:bg-green-50/50
                  "
                >

                  {/* INFORMACIÓN DEL PDF */}
                  <div className="flex min-w-0 items-center gap-3">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-100">

                      <FileText className="h-5 w-5 text-green-700" />

                    </div>

                    <div className="min-w-0">

                      <p className="truncate text-sm font-medium text-gray-900">
                        {attachment.name}
                      </p>

                      <p className="text-xs text-green-600">
                        Documento PDF
                      </p>

                    </div>

                  </div>

                  {/* BOTÓN ELIMINAR */}
                  <button
                    type="button"
                    onClick={() =>
                      handleDelete(
                        attachment.id,
                      )
                    }
                    disabled={
                      deletingId ===
                      attachment.id
                    }
                    className="
                      flex
                      h-9
                      w-9
                      shrink-0
                      items-center
                      justify-center
                      rounded-lg
                      text-gray-400
                      transition
                      hover:bg-red-50
                      hover:text-red-600
                      disabled:cursor-not-allowed
                      disabled:opacity-50
                    "
                    title="Eliminar PDF"
                  >

                    {deletingId ===
                    attachment.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}

                  </button>

                </div>
              ),
            )}

          </div>

        </div>
      )}

    </div>
  );
};