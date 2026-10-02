import { Lock } from 'lucide-react';
import { InfoCourseProps } from './InfoCourse.types';

import { VideoCourse } from './VideoCourse';
import { ProgressCourse } from './ProgressCourse';
import { JobCourse } from './jobCourse';
import { QuizCourse } from './QuizCourse';
import { PdfViewer } from './PdfViewer';

export default function InfoCourse(props: InfoCourseProps) {
  const {
    infocourse,
    chapterCourseId,
    userProgress,
    purchasedCourse,
    videoUrl,
    activity,
    userId,
  } = props;

  const {
    title,
    category,
    description: courseDescription,
  } = infocourse;

  const activityDescription =
    activity?.description ?? courseDescription;

  const isVideoType =
    activity?.type === 'VIDEO' ||
    activity?.type === 'RECURSO';

  const isInteractiveType = [
    'FORO',
    'QUIZ',
    'TAREA',
    'EXAMEN',
    'ENCUESTA',
  ].includes(activity?.type ?? '');

  return (
    <div className="w-full relative min-w-0 overflow-hidden">
      {!purchasedCourse && (
        <div className="absolute inset-0 flex flex-col items-center justify-center backdrop-blur-md gap-y-2 h-full z-30 rounded-md text-secondary">
          <Lock className="h-8 w-8" />

          <p className="text-sm">
            Actividad bloqueada. Inscríbete al curso para
            desbloquearla
          </p>
        </div>
      )}

      {/* Video */}
      {isVideoType && videoUrl && (
        <VideoCourse videoUrl={videoUrl} />
      )}

      {isVideoType && !videoUrl && (
        <div className="w-full h-64 bg-gray-200 rounded-md flex items-center justify-center">
          <span className="text-sm text-gray-400">
            Sin video disponible
          </span>
        </div>
      )}

      {/* Progreso */}
      <ProgressCourse
        userProgress={userProgress}
        chapterCourseId={chapterCourseId}
        infoCourse={infocourse}
      />

      {/* Información del curso */}
      <div className="mt-4 bg-white rounded-md p-6 shadow-md min-w-0 overflow-hidden">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4 wrap-break-word [word-break:break-word]">
          {title}
        </h2>

        <div className="w-fit mb-4 px-2 py-1 bg-green-700 text-white rounded-full text-xs shadow-md">
          {category}
        </div>

        <div
          className="
            text-gray-600 text-sm max-w-full overflow-hidden
            wrap-break-word

            [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:mb-4 [&_h1]:text-primary
            [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:mb-3
            [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:mb-2

            [&_p]:mb-3
            [&_p]:wrap-break-word

            [&_strong]:font-bold

            [&_ul]:list-disc [&_ul]:ml-5
            [&_ol]:list-decimal [&_ol]:ml-5

            [&_a]:text-blue-600 [&_a]:underline
            [&_a]:wrap-break-word

            [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-md
            [&_video]:max-w-full
            [&_iframe]:max-w-full
            [&_table]:max-w-full

            [&_pre]:overflow-x-auto
            [&_pre]:whitespace-pre-wrap
            [&_code]:wrap-break-word
          "
          dangerouslySetInnerHTML={{
            __html:
              activityDescription ??
              'No hay descripción disponible para esta actividad.',
          }}
        />
        {activity?.attachments &&
      activity.attachments.length > 0 && (
        <PdfViewer
          attachments={activity.attachments}
        />
      )}
        </div>

      {/* Actividades del estudiante */}

      {activity?.type === 'TAREA' && activity.hasTask && (
        <JobCourse
          activity={activity}
          userId={userId}
        />
      )}

      {activity?.type === 'QUIZ' && (
        <QuizCourse
          activity={activity}
        />
      )}
    </div>
  );
}