'use client';

import {
  Calendar,
  ClipboardCheck,
  Award,
  Clock,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';

import { QuizCourseProps } from './QuizCourse.types';

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  points: number;
}

interface QuizResult {
  score: number;
  correctCount: number;
  totalQuestions: number;
  totalPoints: number;
  maxPoints: number;
  durationSeconds: number;
}

export function QuizCourse({ activity }: QuizCourseProps) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const [isLoading, setIsLoading] = useState(true);
  const [isStarting, setIsStarting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [started, setStarted] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const [result, setResult] = useState<QuizResult | null>(null);

  const [startedAt, setStartedAt] = useState<Date | null>(null);

  /*
   * Verificar si el estudiante ya realizó el quiz
   */
  useEffect(() => {
    const checkAttempt = async () => {
      try {
        const response = await axios.get(
          `/api/course/${activity.courseId}/chapter/${activity.id}/quiz/student`,
        );

        if (response.data.attempt) {
          setIsCompleted(true);
          setResult(response.data.attempt);
        }
      } catch (error) {
        console.error(
          'Error verificando intento del quiz:',
          error,
        );
      } finally {
        setIsLoading(false);
      }
    };

    checkAttempt();
  }, [activity.courseId, activity.id]);

  /*
   * Cargar preguntas
   */
  const loadQuiz = async () => {
    try {
      setIsStarting(true);

      const response = await axios.get(
        `/api/course/${activity.courseId}/chapter/${activity.id}/quiz/student`,
      );

      setQuestions(response.data.questions ?? []);

      setAnswers({});

      setStartedAt(new Date());

      setStarted(true);
    } catch (error) {
      console.error(error);

      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.error ||
              'No se pudo cargar el quiz.'
          : 'No se pudo cargar el quiz.',
      );
    } finally {
      setIsStarting(false);
    }
  };

  /*
   * Seleccionar respuesta
   */
  const handleAnswerChange = (
    questionId: string,
    answer: string,
  ) => {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: answer,
    }));
  };

  /*
   * Enviar quiz
   */
  const handleSubmit = async () => {
    if (questions.length === 0) {
      toast.error('El quiz no tiene preguntas.');
      return;
    }

    const unanswered = questions.filter(
      (question) => !answers[question.id],
    );

    if (unanswered.length > 0) {
      toast.error(
        `Debes responder todas las preguntas. Faltan ${unanswered.length}.`,
      );

      return;
    }

    try {
      setIsSubmitting(true);

      const response = await axios.post(
        `/api/course/${activity.courseId}/chapter/${activity.id}/quiz/student`,
        {
          answers,
          startedAt:
            startedAt?.toISOString() ??
            new Date().toISOString(),
        },
      );

      setResult(response.data.result);

      setIsCompleted(true);

      setStarted(false);

      toast.success('Quiz enviado correctamente.');
    } catch (error) {
      console.error(error);

      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.error ||
              'No se pudo enviar el quiz.'
          : 'No se pudo enviar el quiz.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  /*
   * Cargando información
   */
  if (isLoading) {
    return (
      <div className="mt-6 bg-white rounded-lg border shadow-sm p-6">
        <div className="flex items-center justify-center gap-2 text-gray-500">
          <Loader2 className="h-5 w-5 animate-spin" />

          <span>
            Cargando información del quiz...
          </span>
        </div>
      </div>
    );
  }

  /*
   * Resultado
   */
  if (isCompleted && result) {
    return (
      <div className="mt-6 bg-white rounded-lg border shadow-sm overflow-hidden">
        <div className="border-b p-5 flex items-center gap-3 bg-green-50">
          <CheckCircle2 className="h-6 w-6 text-green-700" />

          <div>
            <h2 className="font-semibold text-lg">
              {activity.title}
            </h2>

            <p className="text-sm text-gray-500">
              Quiz completado
            </p>
          </div>
        </div>

        <div className="p-6">
          <div className="rounded-lg bg-green-50 border border-green-200 p-6 text-center">
            <p className="text-sm text-gray-500 mb-2">
              Tu resultado
            </p>

            <p className="text-4xl font-bold text-green-700">
              {result.score.toFixed(2)}
            </p>

            <p className="text-sm text-gray-500 mt-1">
              sobre {result.maxPoints}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-5">
            <div className="rounded-lg bg-gray-50 p-4 text-center">
              <p className="text-sm text-gray-500">
                Respuestas correctas
              </p>

              <p className="text-xl font-semibold">
                {result.correctCount} /{' '}
                {result.totalQuestions}
              </p>
            </div>

            <div className="rounded-lg bg-gray-50 p-4 text-center">
              <p className="text-sm text-gray-500">
                Puntos obtenidos
              </p>

              <p className="text-xl font-semibold">
                {result.score.toFixed(2)} /{' '}
                {result.maxPoints}
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-md bg-gray-50 p-4 text-sm text-gray-600">
            <p>
              Tiempo empleado:{' '}
              <strong>
                {Math.floor(
                  result.durationSeconds / 60,
                )}
                min{' '}
                {result.durationSeconds % 60}
                s
              </strong>
            </p>
          </div>
        </div>
      </div>
    );
  }

  /*
   * Quiz abierto
   */
  if (started) {
    return (
      <div className="mt-6 bg-white rounded-lg border shadow-sm overflow-hidden">
        <div className="border-b p-5 bg-green-50">
          <div className="flex items-center gap-3">
            <ClipboardCheck className="h-6 w-6 text-green-700" />

            <div>
              <h2 className="font-semibold text-lg">
                {activity.title}
              </h2>

              <p className="text-sm text-gray-500">
                Selecciona una única respuesta por pregunta.
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 space-y-6">
          {questions.map((question, index) => (
            <div
              key={question.id}
              className="rounded-lg border p-5"
            >
              <div className="mb-4">
                <p className="font-semibold text-gray-800">
                  {index + 1}. {question.question}
                </p>

                <p className="text-xs text-gray-500 mt-1">
                  {question.points}{' '}
                  {question.points === 1
                    ? 'punto'
                    : 'puntos'}
                </p>
              </div>

              <div className="space-y-3">
                {question.options.map(
                  (option, optionIndex) => {
                    const isSelected =
                      answers[question.id] === option;

                    return (
                      <label
                        key={`${question.id}-${optionIndex}`}
                        className={`flex items-center gap-3 rounded-md border p-3 cursor-pointer transition ${
                          isSelected
                            ? 'border-green-600 bg-green-50'
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`question-${question.id}`}
                          value={option}
                          checked={isSelected}
                          onChange={() =>
                            handleAnswerChange(
                              question.id,
                              option,
                            )
                          }
                          className="h-4 w-4"
                        />

                        <span className="text-sm text-gray-700">
                          {option}
                        </span>
                      </label>
                    );
                  },
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t p-5 bg-gray-50">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full rounded-md bg-green-700 px-4 py-3 text-white font-medium hover:bg-green-600 disabled:opacity-50"
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" />

                Calificando...
              </span>
            ) : (
              'Enviar quiz'
            )}
          </button>
        </div>
      </div>
    );
  }

  /*
   * Información inicial
   */
  const isExpired =
    activity.dueDate &&
    new Date(activity.dueDate).getTime() <
      Date.now();

  return (
    <div className="mt-6 bg-white rounded-lg border shadow-sm overflow-hidden">
      {/* Encabezado */}
      <div className="border-b p-5 flex items-center gap-3 bg-green-50">
        <ClipboardCheck className="h-6 w-6 text-green-700" />

        <div>
          <h2 className="font-semibold text-lg">
            {activity.title}
          </h2>

          <p className="text-sm text-gray-500">
            Quiz de selección única
          </p>
        </div>
      </div>

      {/* Información */}
      <div className="p-5 space-y-4">
        <div className="flex items-center gap-3">
          <Calendar className="h-5 w-5 text-green-700" />

          <div>
            <p className="text-sm text-gray-500">
              Fecha límite
            </p>

            <p className="font-medium">
              {activity.dueDate
                ? new Date(
                    activity.dueDate,
                  ).toLocaleString()
                : 'Sin fecha'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Award className="h-5 w-5 text-green-700" />

          <div>
            <p className="text-sm text-gray-500">
              Nota máxima
            </p>

            <p className="font-medium">
              {activity.maxScore ?? 0}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Clock className="h-5 w-5 text-green-700" />

          <div>
            <p className="text-sm text-gray-500">
              Estado
            </p>

            <p
              className={`font-semibold ${
                isExpired
                  ? 'text-red-600'
                  : 'text-orange-500'
              }`}
            >
              {isExpired
                ? 'Fecha vencida'
                : 'Pendiente'}
            </p>
          </div>
        </div>
      </div>

      {/* Acción */}
      <div className="mx-5 mb-5 rounded-lg border bg-gray-50 p-6">
        <p className="text-sm text-gray-500 mb-5">
          Al comenzar el quiz podrás visualizar las
          preguntas y seleccionar una única respuesta
          para cada una.
        </p>

        <button
          type="button"
          onClick={loadQuiz}
          disabled={
            isStarting || Boolean(isExpired)
          }
          className="w-full rounded-md bg-green-700 px-4 py-3 text-white font-medium hover:bg-green-600 disabled:opacity-50"
        >
          {isStarting ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />

              Cargando quiz...
            </span>
          ) : isExpired ? (
            'Quiz cerrado'
          ) : (
            'Realizar quiz'
          )}
        </button>
      </div>
    </div>
  );
}