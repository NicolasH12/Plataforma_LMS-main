'use client';

import { Calendar, ClipboardList, Award, Clock } from 'lucide-react';
import { UploadButton } from '@/lib/uploadthing';
import { JobCourseProps } from './JobCourse.types';
import axios from 'axios';
import { toast } from 'sonner';
import { useEffect, useState } from 'react';
import { useAnalytics } from '@/components/AnalyticsProvider';

export function JobCourse({ activity }: JobCourseProps) {
  const { trackSubmission } = useAnalytics();
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkSubmission = async () => {
      try {
        const response = await axios.get(
          `/api/submission?activityId=${activity.id}`,
        );
        if (response.data.submission) {
          setIsSubmitted(true);
        }
      } catch (error) {
        console.error('Error checking submission:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkSubmission();
  }, [activity.id]);

  return (
    <div className="mt-6 bg-white rounded-lg border shadow-sm">
      {/* Encabezado */}
      <div className="border-b p-5 flex items-center gap-3">
        <ClipboardList className="h-6 w-6 text-violet-600" />

        <div>
          <h2 className="font-semibold text-lg">{activity.title}</h2>

          <p
            className="text-sm text-gray-500"
            dangerouslySetInnerHTML={{
              __html: activity.taskInstructions || 'Sin descripción',
            }}
          />
        </div>
      </div>

      {/* Información */}
      <div className="p-5 space-y-4">
        <div className="flex items-center gap-3">
          <Calendar className="h-5 w-5 text-violet-600" />

          <div>
            <p className="text-sm text-gray-500">Fecha límite</p>

            <p className="font-medium">
              {activity.dueDate
                ? new Date(activity.dueDate).toLocaleDateString()
                : 'Sin fecha'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Award className="h-5 w-5 text-yellow-500" />

          <div>
            <p className="text-sm text-gray-500">Puntaje máximo</p>

            <p className="font-medium">{activity.maxScore ?? 0} puntos</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Clock className="h-5 w-5 text-blue-500" />

          <div>
            <p className="text-sm text-gray-500">Estado</p>

            <p
              className={`font-semibold ${
                isSubmitted ? 'text-green-600' : 'text-orange-500'
              }`}
            >
              {isSubmitted ? 'Entregado' : 'Pendiente'}
            </p>
          </div>
        </div>
      </div>

      {/* Formulario */}
      <div className="mt-6 mx-5 mb-5 rounded-lg border bg-gray-50 p-6">
        <h3 className="text-lg font-semibold mb-3">📤 Entregar actividad</h3>

        <p className="text-sm text-gray-500 mb-6">
          Sube un archivo PDF, Word o Imagen.
        </p>

        {!isSubmitted ? (
          <UploadButton
            endpoint="assignmentUploader"
            appearance={{
              button:
                'w-full bg-violet-600 hover:bg-violet-700 text-white rounded-md',
              allowedContent: 'text-gray-500 text-sm',
            }}
            onUploadBegin={() => {
              setIsUploading(true);
            }}
            onClientUploadComplete={async (res) => {
              setIsUploading(false);

              if (!res || res.length === 0) {
                toast.error('No se recibió ningún archivo.');
                return;
              }

              const uploadedFile = res[0];

              try {
                await axios.post('/api/submission', {
                  activityId: activity.id,
                  fileUrl: uploadedFile.url,
                  fileName: uploadedFile.name,
                  fileSize: uploadedFile.size,
                  fileType: uploadedFile.type,
                });

                setIsSubmitted(true);
                trackSubmission();

                toast.success('Actividad entregada correctamente');
              } catch (error) {
                console.error(error);

                toast.error('No se pudo guardar la entrega.');
              }
            }}
            onUploadError={(error: Error) => {
              setIsUploading(false);

              console.error(error);

              toast.error(error.message);
            }}
          />
        ) : (
          <div className="w-full rounded-md bg-violet-400 p-3 text-sm text-black text-center font-medium">
            ✅ Actividad ya entregada
          </div>
        )}

        {isUploading && (
          <div className="mt-4 text-sm text-violet-600">
            Subiendo archivo...
          </div>
        )}

        {isSubmitted && (
          <div className="mt-4 rounded-md bg-green-100 p-3 text-sm text-green-700">
            ✅ Tu actividad fue entregada correctamente.
          </div>
        )}
      </div>
    </div>
  );
}
