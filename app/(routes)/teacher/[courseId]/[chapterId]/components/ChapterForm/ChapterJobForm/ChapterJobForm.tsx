'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';

import { ChapterJobFormProps } from './ChapterJobForm.types';

type ActivityMode = 'TAREA' | 'QUIZ';

export function ChapterJobForm({
  activity,
  courseId,
}: ChapterJobFormProps) {
  const router = useRouter();

  const [hasTask, setHasTask] = useState(!!activity?.hasTask);

  const [activityMode, setActivityMode] = useState<ActivityMode>(
    activity?.type === 'QUIZ' ? 'QUIZ' : 'TAREA',
  );

  const [title, setTitle] = useState(activity?.title ?? '');

  const [taskInstructions, setTaskInstructions] = useState(
    activity?.taskInstructions ?? '',
  );

  const [dueDate, setDueDate] = useState(
    activity?.dueDate
      ? new Date(activity.dueDate).toISOString().slice(0, 10)
      : '',
  );

  const [maxScore, setMaxScore] = useState(
    activity?.maxScore?.toString() ?? '',
  );

  const [errors, setErrors] = useState({
    title: '',
    taskInstructions: '',
    dueDate: '',
    maxScore: '',
  });

  useEffect(() => {
    setHasTask(!!activity?.hasTask);

    setActivityMode(
      activity?.type === 'QUIZ' ? 'QUIZ' : 'TAREA',
    );

    setTitle(activity?.title ?? '');

    setTaskInstructions(
      activity?.taskInstructions ?? '',
    );

    setDueDate(
      activity?.dueDate
        ? new Date(activity.dueDate).toISOString().slice(0, 10)
        : '',
    );

    setMaxScore(
      activity?.maxScore?.toString() ?? '',
    );
  }, [activity]);

  const validate = () => {
    const newErrors = {
      title: '',
      taskInstructions: '',
      dueDate: '',
      maxScore: '',
    };

    let isValid = true;

    // -----------------------------
    // TÍTULO
    // -----------------------------
    if (!title.trim()) {
      newErrors.title = 'El título es obligatorio';
      isValid = false;
    } else if (title.trim().length < 5) {
      newErrors.title = 'Debe tener al menos 5 caracteres';
      isValid = false;
    }

    // -----------------------------
    // DESCRIPCIÓN
    // -----------------------------
    if (!taskInstructions.trim()) {
      newErrors.taskInstructions = 'La descripción es obligatoria';
      isValid = false;
    } else if (taskInstructions.trim().length < 20) {
      newErrors.taskInstructions =
        'La descripción debe tener al menos 20 caracteres';
      isValid = false;
    }

    // -----------------------------
    // FECHA
    // -----------------------------
    if (!dueDate) {
      newErrors.dueDate = 'Seleccione una fecha';
      isValid = false;
    } else {
      const today = new Date();

      today.setHours(0, 0, 0, 0);

      const selected = new Date(dueDate);

      if (selected <= today) {
        newErrors.dueDate =
          'La fecha debe ser posterior al día de hoy';

        isValid = false;
      }
    }

    // -----------------------------
    // PUNTAJE
    // -----------------------------
    const score = Number(maxScore);

    if (!maxScore) {
      newErrors.maxScore = 'Ingrese un puntaje';
      isValid = false;
    } else if (score < 1 || score > 100) {
      newErrors.maxScore =
        'El puntaje debe estar entre 1 y 100';

      isValid = false;
    }

    setErrors(newErrors);

    return isValid;
  };

  const onSave = async () => {
    if (!validate()) return;

    console.log('Guardando actividad...');

    console.log({
      title,
      taskInstructions,
      hasTask,
      dueDate,
      maxScore,
      activityMode,
    });

    try {
      await axios.patch(
        `/api/course/${courseId}/chapter/${activity.id}`,
        {
          title,
          taskInstructions,
          hasTask,
          dueDate,
          maxScore: Number(maxScore),

          // NUEVO
          type: activityMode,
        },
      );

      toast.success('Actividad guardada');

      router.refresh();
    } catch (error: unknown) {
      console.log(error);

      if (axios.isAxiosError(error) && error.response) {
        console.log(
          'STATUS:',
          error.response.status,
        );

        console.log(
          'DATA:',
          error.response.data,
        );
      }

      toast.error(
        'No se pudo guardar la actividad',
      );
    }
  };

  return (
    <div className="bg-white rounded-md p-6 mt-6">
      <h2 className="text-lg font-semibold">
        Configuración de la actividad
      </h2>

      {/* ACTIVAR ACTIVIDAD */}
      <div className="flex items-center gap-3 mt-4">
        <Checkbox
          checked={hasTask}
          onCheckedChange={(value) =>
            setHasTask(!!value)
          }
        />

        <Label>
          Agregar una actividad a este capítulo
        </Label>
      </div>

      {hasTask && (
        <div className="mt-6 space-y-6">

          {/* TIPO DE ACTIVIDAD */}
          <div>
            <Label>
              Tipo de actividad
            </Label>

            <select
              value={activityMode}
              onChange={(e) =>
                setActivityMode(
                  e.target.value as ActivityMode,
                )
              }
              className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="TAREA">
                Tarea
              </option>

              <option value="QUIZ">
                Quiz
              </option>
            </select>
          </div>

          {/* TÍTULO */}
          <div>
            <Label>
              Título de la actividad
            </Label>

            <Input
              value={title}
              onChange={(e) =>
                setTitle(e.target.value)
              }
              placeholder="Ej: Taller de React"
            />

            {errors.title && (
              <p className="text-red-500 text-sm mt-1">
                {errors.title}
              </p>
            )}
          </div>

          {/* DESCRIPCIÓN */}
          <div>
            <Label>
              {activityMode === 'QUIZ'
                ? 'Descripción del quiz'
                : 'Descripción de la tarea'}
            </Label>

            <Textarea
              value={taskInstructions}
              onChange={(e) =>
                setTaskInstructions(
                  e.target.value,
                )
              }
              placeholder={
                activityMode === 'QUIZ'
                  ? 'Describe lo que evaluará este quiz...'
                  : 'Describe la actividad...'
              }
            />

            {errors.taskInstructions && (
              <p className="text-red-500 text-sm mt-1">
                {errors.taskInstructions}
              </p>
            )}
          </div>

          {/* FECHA */}
          <div>
            <Label>
              Fecha límite
            </Label>

            <Input
              type="date"
              value={dueDate}
              onChange={(e) =>
                setDueDate(e.target.value)
              }
            />

            {errors.dueDate && (
              <p className="text-red-500 text-sm mt-1">
                {errors.dueDate}
              </p>
            )}
          </div>

          {/* PUNTAJE */}
          <div>
            <Label>
              Puntaje máximo
            </Label>

            <Input
              type="number"
              value={maxScore}
              onChange={(e) =>
                setMaxScore(e.target.value)
              }
              placeholder="100"
            />

            {errors.maxScore && (
              <p className="text-red-500 text-sm mt-1">
                {errors.maxScore}
              </p>
            )}
          </div>

          {/* MENSAJE TEMPORAL PARA QUIZ */}
          {activityMode === 'QUIZ' && (
            <div className="rounded-md border border-blue-200 bg-blue-50 p-4">
              <p className="text-sm text-blue-700">
                El formulario de preguntas del quiz
                lo agregaremos en el siguiente paso.
              </p>
            </div>
          )}

          <Button onClick={onSave}>
            Guardar actividad
          </Button>
        </div>
      )}
    </div>
  );
}