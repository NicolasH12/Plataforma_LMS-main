'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

import {
  ChapterQuizFormProps,
  QuizQuestion,
} from './ChapterQuizForm.types';

const createEmptyQuestion = (): QuizQuestion => ({
  question: '',
  options: ['', '', '', ''],
  correctAnswer: '',
  points: 1,
});

interface QuizQuestionResponse {
  id: string;
  question: string;
  options: unknown;
  correctAnswer: string | null;
  points: number;
}

export function ChapterQuizForm({
  activity,
  courseId,
}: ChapterQuizFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState(activity.title ?? '');

  const [description, setDescription] = useState(
    activity.description ?? '',
  );

  const [maxScore, setMaxScore] = useState(
    activity.maxScore?.toString() ?? '',
  );

  const [dueDate, setDueDate] = useState(
    activity.dueDate
      ? new Date(activity.dueDate).toISOString().slice(0, 16)
      : '',
  );

  const [questions, setQuestions] = useState<QuizQuestion[]>([
    createEmptyQuestion(),
  ]);

  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [loading, setLoading] = useState(false);

  /*
   * Cargar información del Activity
   */
  useEffect(() => {
    setTitle(activity.title ?? '');
    setDescription(activity.description ?? '');
    setMaxScore(activity.maxScore?.toString() ?? '');

    setDueDate(
      activity.dueDate
        ? new Date(activity.dueDate).toISOString().slice(0, 16)
        : '',
    );
  }, [activity]);

  /*
   * Cargar las preguntas existentes del Quiz
   */
  useEffect(() => {
    const loadQuestions = async () => {
      try {
        setLoadingQuestions(true);

        const response = await axios.get<QuizQuestionResponse[]>(
          `/api/course/${courseId}/chapter/${activity.id}/quiz`,
        );

        const loadedQuestions: QuizQuestion[] = response.data.map(
          (item) => ({
            id: item.id,
            question: item.question,
            options: Array.isArray(item.options)
              ? item.options.map((option) => String(option))
              : ['', '', '', ''],
            correctAnswer: item.correctAnswer ?? '',
            points: Number(item.points),
          }),
        );

        /*
         * Si el quiz ya tiene preguntas,
         * las cargamos.
         *
         * Si todavía no tiene preguntas,
         * dejamos una pregunta vacía.
         */
        if (loadedQuestions.length > 0) {
          setQuestions(loadedQuestions);
        } else {
          setQuestions([createEmptyQuestion()]);
        }
      } catch (error) {
        console.error(
          '========== ERROR CARGANDO PREGUNTAS =========='
        );
        console.error(error);

        toast.error('No se pudieron cargar las preguntas del quiz');

        setQuestions([createEmptyQuestion()]);
      } finally {
        setLoadingQuestions(false);
      }
    };

    loadQuestions();
  }, [courseId, activity.id]);

  /*
   * Actualizar pregunta
   */
  const updateQuestion = (
    questionIndex: number,
    field: keyof QuizQuestion,
    value: string | number,
  ) => {
    setQuestions((currentQuestions) =>
      currentQuestions.map((question, index) => {
        if (index !== questionIndex) {
          return question;
        }

        return {
          ...question,
          [field]: value,
        };
      }),
    );
  };

  /*
   * Actualizar opción
   */
  const updateOption = (
    questionIndex: number,
    optionIndex: number,
    value: string,
  ) => {
    setQuestions((currentQuestions) =>
      currentQuestions.map((question, index) => {
        if (index !== questionIndex) {
          return question;
        }

        const newOptions = [...question.options];

        const previousOption = newOptions[optionIndex];

        newOptions[optionIndex] = value;

        return {
          ...question,
          options: newOptions,

          /*
           * Si la opción que era correcta cambia de texto,
           * actualizamos también la respuesta correcta.
           */
          correctAnswer:
            question.correctAnswer === previousOption
              ? value
              : question.correctAnswer,
        };
      }),
    );
  };

  /*
   * Agregar pregunta
   */
  const addQuestion = () => {
    setQuestions((currentQuestions) => [
      ...currentQuestions,
      createEmptyQuestion(),
    ]);
  };

  /*
   * Eliminar pregunta
   */
  const removeQuestion = (questionIndex: number) => {
    if (questions.length === 1) {
      toast.error('El quiz debe tener al menos una pregunta');
      return;
    }

    setQuestions((currentQuestions) =>
      currentQuestions.filter(
        (_, index) => index !== questionIndex,
      ),
    );
  };

  /*
   * Validar formulario
   */
  const validate = () => {
    if (!title.trim()) {
      toast.error('El título del quiz es obligatorio');
      return false;
    }

    if (title.trim().length < 5) {
      toast.error(
        'El título del quiz debe tener al menos 5 caracteres',
      );
      return false;
    }

    if (!description.trim()) {
      toast.error('La descripción del quiz es obligatoria');
      return false;
    }

    /*
     * Validar fecha máxima
     */
    if (!dueDate) {
      toast.error(
        'Debes seleccionar una fecha máxima para realizar el quiz',
      );
      return false;
    }

    const selectedDate = new Date(dueDate);
    const now = new Date();

    if (Number.isNaN(selectedDate.getTime())) {
      toast.error('La fecha máxima no es válida');
      return false;
    }

    if (selectedDate <= now) {
      toast.error(
        'La fecha máxima debe ser posterior a la fecha actual',
      );
      return false;
    }

    if (questions.length === 0) {
      toast.error('Agrega al menos una pregunta');
      return false;
    }

    /*
     * Validar preguntas
     */
    for (
      let index = 0;
      index < questions.length;
      index++
    ) {
      const question = questions[index];

      if (!question.question.trim()) {
        toast.error(
          `La pregunta ${index + 1} no tiene contenido`,
        );
        return false;
      }

      if (question.question.trim().length < 5) {
        toast.error(
          `La pregunta ${index + 1} debe tener al menos 5 caracteres`,
        );
        return false;
      }

      if (question.options.length !== 4) {
        toast.error(
          `La pregunta ${index + 1} debe tener 4 opciones`,
        );
        return false;
      }

      /*
       * Validar opciones
       */
      for (
        let optionIndex = 0;
        optionIndex < 4;
        optionIndex++
      ) {
        if (!question.options[optionIndex].trim()) {
          toast.error(
            `La opción ${String.fromCharCode(
              65 + optionIndex,
            )} de la pregunta ${index + 1} está vacía`,
          );
          return false;
        }
      }

      /*
       * Validar respuesta correcta
       */
      if (!question.correctAnswer) {
        toast.error(
          `Selecciona la respuesta correcta de la pregunta ${
            index + 1
          }`,
        );
        return false;
      }

      if (!question.options.includes(question.correctAnswer)) {
        toast.error(
          `La respuesta correcta de la pregunta ${
            index + 1
          } no coincide con sus opciones`,
        );
        return false;
      }

      /*
       * Validar puntos
       */
      if (!question.points || question.points <= 0) {
        toast.error(
          `La pregunta ${
            index + 1
          } debe tener un puntaje mayor que 0`,
        );
        return false;
      }
    }

    /*
     * Calcular puntaje de todas las preguntas
     */
    const calculatedScore = questions.reduce(
      (total, question) => total + question.points,
      0,
    );

    /*
     * Validar puntaje máximo
     */
    if (!maxScore) {
      toast.error('Ingresa el puntaje máximo del quiz');
      return false;
    }

    const numericMaxScore = Number(maxScore);

    if (
      Number.isNaN(numericMaxScore) ||
      numericMaxScore <= 0
    ) {
      toast.error(
        'El puntaje máximo debe ser mayor que 0',
      );
      return false;
    }

    /*
     * Los puntos de las preguntas deben coincidir
     * con el puntaje máximo.
     */
    if (calculatedScore !== numericMaxScore) {
      toast.error(
        `El puntaje de las preguntas (${calculatedScore}) debe coincidir con el puntaje máximo (${numericMaxScore})`,
      );
      return false;
    }

    return true;
  };

  /*
   * Guardar Quiz
   */
  const onSave = async () => {
    if (!validate()) {
      return;
    }

    try {
      setLoading(true);

      /*
       * 1. Actualizar información principal del Activity
       */
      await axios.patch(
        `/api/course/${courseId}/chapter/${activity.id}`,
        {
          title: title.trim(),
          description: description.trim(),
          type: 'QUIZ',
          hasTask: false,
          maxScore: Number(maxScore),

          /*
           * Guardamos la fecha máxima.
           */
          dueDate: dueDate || null,
        },
      );

      /*
       * 2. Guardar preguntas
       */
      await axios.put(
        `/api/course/${courseId}/chapter/${activity.id}/quiz`,
        {
          questions: questions.map((question) => ({
            id: question.id,
            question: question.question.trim(),
            options: question.options.map((option) =>
              option.trim(),
            ),
            correctAnswer: question.correctAnswer,
            points: question.points,
          })),
        },
      );

      toast.success('Quiz guardado correctamente');

      router.refresh();
    } catch (error) {
      console.error(
        '========== ERROR GUARDANDO QUIZ =========='
      );
      console.error(error);

      if (axios.isAxiosError(error)) {
        console.error(
          'STATUS:',
          error.response?.status,
        );

        console.error(
          'DATA:',
          error.response?.data,
        );
      }

      toast.error('No se pudo guardar el quiz');
    } finally {
      setLoading(false);
    }
  };

  /*
   * Mientras cargamos las preguntas
   */
  if (loadingQuestions) {
    return (
      <div className="bg-white rounded-md p-6 mt-6">
        <p className="text-sm text-gray-500">
          Cargando configuración del quiz...
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-md p-6 mt-6 space-y-8">

      {/* INFORMACIÓN GENERAL */}
      <div>
        <h2 className="text-lg font-semibold">
          Configuración del quiz
        </h2>

        <p className="text-sm text-gray-500 mt-1">
          Crea un cuestionario de selección múltiple
          para los estudiantes.
        </p>
      </div>

      {/* TÍTULO */}
      <div className="space-y-2">
        <Label htmlFor="quiz-title">
          Título del quiz
        </Label>

        <Input
          id="quiz-title"
          value={title}
          onChange={(event) =>
            setTitle(event.target.value)
          }
          placeholder="Ej: Quiz de fundamentos de React"
        />
      </div>

      {/* DESCRIPCIÓN */}
      <div className="space-y-2">
        <Label htmlFor="quiz-description">
          Descripción
        </Label>

        <Textarea
          id="quiz-description"
          value={description}
          onChange={(event) =>
            setDescription(event.target.value)
          }
          placeholder="Describe brevemente el contenido del quiz..."
          rows={4}
        />
      </div>

      {/* FECHA MÁXIMA */}
      <div className="space-y-2">
        <Label htmlFor="quiz-due-date">
          Fecha máxima para realizar el quiz
        </Label>

        <Input
          id="quiz-due-date"
          type="datetime-local"
          value={dueDate}
          onChange={(event) =>
            setDueDate(event.target.value)
          }
        />

        <p className="text-xs text-gray-500">
          El estudiante podrá realizar el quiz hasta esta
          fecha y hora.
        </p>
      </div>

      {/* PUNTAJE */}
      <div className="space-y-2">
        <Label htmlFor="quiz-max-score">
          Puntaje máximo
        </Label>

        <Input
          id="quiz-max-score"
          type="number"
          min="1"
          value={maxScore}
          onChange={(event) =>
            setMaxScore(event.target.value)
          }
          placeholder="Ej: 10"
        />

        <p className="text-xs text-gray-500">
          La suma de los puntos de las preguntas debe
          coincidir con este valor.
        </p>
      </div>

      {/* PREGUNTAS */}
      <div className="space-y-6">

        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold">
              Preguntas
            </h3>

            <p className="text-sm text-gray-500">
              {questions.length}{' '}
              {questions.length === 1
                ? 'pregunta configurada'
                : 'preguntas configuradas'}
              . Cada pregunta debe tener cuatro opciones
              y una respuesta correcta.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={addQuestion}
          >
            <Plus className="w-4 h-4 mr-2" />
            Agregar pregunta
          </Button>
        </div>

        {questions.map(
          (question, questionIndex) => (
            <div
              key={question.id ?? `new-${questionIndex}`}
              className="border rounded-lg p-5 space-y-5"
            >

              {/* ENCABEZADO */}
              <div className="flex items-center justify-between">
                <h4 className="font-semibold">
                  Pregunta {questionIndex + 1}
                </h4>

                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() =>
                    removeQuestion(questionIndex)
                  }
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Eliminar
                </Button>
              </div>

              {/* PREGUNTA */}
              <div className="space-y-2">
                <Label>
                  Pregunta
                </Label>

                <Textarea
                  value={question.question}
                  onChange={(event) =>
                    updateQuestion(
                      questionIndex,
                      'question',
                      event.target.value,
                    )
                  }
                  placeholder="Escribe la pregunta..."
                  rows={3}
                />
              </div>

              {/* OPCIONES */}
              <div className="space-y-4">
                <Label>
                  Opciones de respuesta
                </Label>

                {question.options.map(
                  (option, optionIndex) => {
                    const letter =
                      String.fromCharCode(
                        65 + optionIndex,
                      );

                    return (
                      <div
                        key={optionIndex}
                        className="flex items-center gap-3"
                      >
                        <div className="w-8 h-8 rounded-full border flex items-center justify-center text-sm font-semibold shrink-0">
                          {letter}
                        </div>

                        <Input
                          value={option}
                          onChange={(event) =>
                            updateOption(
                              questionIndex,
                              optionIndex,
                              event.target.value,
                            )
                          }
                          placeholder={`Opción ${letter}`}
                        />
                      </div>
                    );
                  },
                )}
              </div>

              {/* RESPUESTA CORRECTA */}
              <div className="space-y-2">
                <Label>
                  Respuesta correcta
                </Label>

                <select
                  value={question.correctAnswer}
                  onChange={(event) =>
                    updateQuestion(
                      questionIndex,
                      'correctAnswer',
                      event.target.value,
                    )
                  }
                  className="w-full border rounded-md px-3 py-2 text-sm bg-white"
                >
                  <option value="">
                    Selecciona la respuesta correcta
                  </option>

                  {question.options.map(
                    (option, optionIndex) => (
                      <option
                        key={optionIndex}
                        value={option}
                        disabled={!option.trim()}
                      >
                        {String.fromCharCode(
                          65 + optionIndex,
                        )}{' '}
                        - {option || 'Sin contenido'}
                      </option>
                    ),
                  )}
                </select>
              </div>

              {/* PUNTOS */}
              <div className="space-y-2">
                <Label>
                  Puntaje de la pregunta
                </Label>

                <Input
                  type="number"
                  min="1"
                  step="0.1"
                  value={question.points}
                  onChange={(event) =>
                    updateQuestion(
                      questionIndex,
                      'points',
                      Number(event.target.value),
                    )
                  }
                />
              </div>
            </div>
          ),
        )}
      </div>

      {/* RESUMEN */}
      <div className="border rounded-md p-4 bg-gray-50">

        <div className="flex justify-between text-sm">
          <span>
            Número de preguntas
          </span>

          <span className="font-semibold">
            {questions.length}
          </span>
        </div>

        <div className="flex justify-between text-sm mt-2">
          <span>
            Puntaje acumulado
          </span>

          <span className="font-semibold">
            {questions.reduce(
              (total, question) =>
                total + question.points,
              0,
            )}
          </span>
        </div>

      </div>

      {/* GUARDAR */}
      <div className="flex justify-end">
        <Button
          type="button"
          onClick={onSave}
          disabled={loading}
        >
          {loading
            ? 'Guardando...'
            : 'Guardar quiz'}
        </Button>
      </div>
    </div>
  );
}