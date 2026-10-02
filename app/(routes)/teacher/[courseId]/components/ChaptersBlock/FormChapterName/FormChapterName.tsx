'use client';

import { FormChapterNameProps } from './FormChapterName.types';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, Controller } from 'react-hook-form';
import * as z from 'zod';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldContent,
} from '@/components/ui/field';

import { toast } from 'sonner';
import axios from 'axios';
import { useRouter } from 'next/navigation';

import { formSchema } from './FormChapterName.form';

const chapterFormSchema = formSchema.extend({
  type: z.enum(['VIDEO', 'TAREA', 'QUIZ','FORO']),
});

export function FormChapterName(props: FormChapterNameProps) {
  const { idCourse, setShowInputChapter } = props;
  const router = useRouter();

  const form = useForm<z.infer<typeof chapterFormSchema>>({
    resolver: zodResolver(chapterFormSchema),
    defaultValues: {
      title: '',
      type: 'VIDEO',
    },
  });

  const onSubmit = async (data: z.infer<typeof chapterFormSchema>) => {
    try {
      await axios.post(`/api/course/${idCourse}/chapter`, {
        title: data.title,
        type: data.type,
      });

      toast.success('Actividad creada 🎉');

      setShowInputChapter(false);
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error('Ups, algo ha ido mal');
    }
  };

  return (
    <div>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-4"
      >
        {/* TÍTULO */}
        <Controller
          name="title"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                Nombre de la actividad
              </FieldLabel>

              <Input
                {...field}
                id={field.name}
                placeholder="Ej: Introducción a React"
                aria-invalid={fieldState.invalid}
              />

              <FieldDescription>
                Este será el nombre que tendrá la actividad.
              </FieldDescription>

              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />

        {/* TIPO DE ACTIVIDAD */}
        <Controller
          name="type"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                Tipo de actividad
              </FieldLabel>

              <select
                {...field}
                id={field.name}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                aria-invalid={fieldState.invalid}
              >
                <option value="VIDEO">Video</option>
                <option value="TAREA">Tarea</option>
                <option value="QUIZ">Quiz</option>
                <option value="FORO">Foro</option>
              </select>

              <FieldDescription>
                Selecciona el tipo de actividad que deseas crear.
              </FieldDescription>

              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />

        {/* BOTÓN */}
        <Button
          type="submit"
          className="w-full"
          disabled={!form.formState.isValid}
        >
          Crear actividad
        </Button>
      </form>
    </div>
  );
}