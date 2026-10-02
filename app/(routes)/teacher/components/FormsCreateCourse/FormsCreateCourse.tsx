'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, Controller } from 'react-hook-form';
import { toast } from 'sonner';
import { formSchema } from './FormsCreateCourse.form';
import * as z from 'zod';
import axios from 'axios';

// UI (nuevo sistema)
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
} from '@/components/ui/field';
import { useRouter } from 'next/navigation';

export function FormsCreateCourse() {
  const route = useRouter();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      courseName: '',
      slug: '',
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      const res = await axios.post('/api/course', data);
      toast('Curso creado exitosamente 🎉');

      route.push(`/teacher/${res.data.id}`);
    } catch (error) {
      console.error(error);
      toast.error('Error al crear el curso');
    }
  };

  return (
    <div className="mx-6 my-4 rounded-lg border bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-xl font-semibold">Crear Curso</h2>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {/* TITLE */}
        <Controller
          name="courseName"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Título</FieldLabel>

              <Input
                {...field}
                id={field.name}
                placeholder="Ej: Curso de React"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* DESCRIPTION */}
        <Controller
          name="slug"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Slug</FieldLabel>

              <Input
                {...field}
                id={field.name}
                placeholder="Slug"
                aria-invalid={fieldState.invalid}
              />

              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* BUTTON */}
        <Button type="submit" className="w-full">
          Crear curso
        </Button>
      </form>
    </div>
  );
}
