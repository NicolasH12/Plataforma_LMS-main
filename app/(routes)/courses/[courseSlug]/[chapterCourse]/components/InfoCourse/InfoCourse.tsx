import { Lock } from "lucide-react";
import { InfoCourseProps } from "./InfoCourse.types";
import { VideoCourse } from "./VideoCourse";
import { ProgressCourse } from "./ProgressCourse";
import { JobCourse } from "./jobCourse";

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

  const { title, category, description } = infocourse;

  const isVideoType =
    activity?.type === "VIDEO" || activity?.type === "RECURSO";

  const isInteractiveType = [
    "FORO",
    "QUIZ",
    "TAREA",
    "EXAMEN",
    "ENCUESTA",
  ].includes(activity?.type ?? "");

  return (
    <div className="w-full relative">
      {!purchasedCourse && (
        <div className="absolute inset-0 flex flex-col items-center justify-center backdrop-blur-md gap-y-2 h-full z-30 rounded-md text-secondary">
          <Lock className="h-8 w-8" />
          <p className="text-sm">
            Actividad bloqueada. Inscríbete al curso para desbloquearla
          </p>
        </div>
      )}

      {/* Video */}
      {isVideoType && videoUrl && <VideoCourse videoUrl={videoUrl} />}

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
      <div className="mt-4 bg-white rounded-md p-6 shadow-md">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">
          {title}
        </h2>

        <div className="w-fit mb-4 px-2 py-1 bg-violet-400 text-white rounded-full text-xs shadow-md">
          {category}
        </div>

        <p className="text-gray-600 text-sm">
          {description}
        </p>
      </div>

      {/* Actividad del estudiante */}
      {activity?.hasTask && (
        <JobCourse
          activity={activity}
          userId={userId}
        />
      )}
    </div>
  );
}