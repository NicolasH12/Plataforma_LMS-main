'use client';
import { Cog } from 'lucide-react';
import { TitleBlock } from '../TitleBlock';
import { CourseFormProps } from './CourseForm.types';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, Controller } from 'react-hook-form';
import * as z from 'zod';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldContent,
} from '@/components/ui/field';

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { formSchema } from './CourseForm.form';
import { toast } from 'sonner';
import axios from 'axios';
import { useRouter } from 'next/navigation';

export function CourseForm(props: CourseFormProps) {
  const { course } = props;
  const route = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: course.title || '',
      slug: course.slug || '',
      description: course.description || '',
      category: course.category || '',
      level: course.level || '',
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      await axios.patch(`/api/course/${course.id}`, data);
      toast('Curso actualizado exitosamente 🎉');
    } catch (error) {
      console.error(error);
      toast.error('ups, algo ha ido mal');
    }
  };

  return (
    <div className="p-6 bg-white rounded-md">
      <TitleBlock title="Configuración del curso" icon={Cog} />

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Controller
            name="title"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Título del curso</FieldLabel>

                <Input
                  {...field}
                  id={field.name}
                  placeholder="Ej: Curso de React"
                  aria-invalid={fieldState.invalid}
                />
                <FieldDescription>
                  Esto es lo que los estudiantes verán.
                </FieldDescription>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="slug"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Url del curso</FieldLabel>

                <Input
                  {...field}
                  id={field.name}
                  placeholder="Ej: curso-de-react"
                  aria-invalid={fieldState.invalid}
                  disabled
                />
                <FieldDescription>
                  Es unico y no se puede modificar.
                </FieldDescription>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="category"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field orientation="responsive" data-invalid={fieldState.invalid}>
                <FieldContent>
                  <FieldLabel htmlFor="form-rhf-select-language">
                    Categoría del curso
                  </FieldLabel>

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </FieldContent>
                <Select
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger
                    id="form-rhf-select-language"
                    aria-invalid={fieldState.invalid}
                    className="min-w-30"
                  >
                    <SelectValue placeholder="Seleccione una categoría" />
                  </SelectTrigger>
                  <SelectContent position="item-aligned">
                    <SelectItem value="Frontend">Frontend</SelectItem>
                    <SelectItem value="Backend">Backend</SelectItem>
                    <SelectItem value="Full Stack">Full Stack</SelectItem>
                    <SelectItem value="Infraestructura">
                      Infraestructura
                    </SelectItem>
                    <SelectItem value="Diseño UX/UI">Diseño UX/UI</SelectItem>
                  </SelectContent>
                </Select>
                <FieldDescription>
                  Esta categoría ayudará a los estudiantes a encontrar tu curso.
                  Elige la que mejor se adapte al contenido que ofreces.
                </FieldDescription>
              </Field>
            )}
          />

          <Controller
            name="level"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field orientation="responsive" data-invalid={fieldState.invalid}>
                <FieldContent>
                  <FieldLabel htmlFor="form-rhf-select-language">
                    Nivel del curso
                  </FieldLabel>

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </FieldContent>
                <Select
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger
                    id="form-rhf-select-language"
                    aria-invalid={fieldState.invalid}
                    className="min-w-30"
                  >
                    <SelectValue placeholder="Seleccione el nivel del curso" />
                  </SelectTrigger>
                  <SelectContent position="item-aligned">
                    <SelectItem value="Principiante">Principiante</SelectItem>
                    <SelectItem value="Intermedio">Intermedio</SelectItem>
                    <SelectItem value="Avanzado">Avanzado</SelectItem>
                  </SelectContent>
                </Select>
                <FieldDescription>
                  Esta categoría ayudará a los estudiantes a encontrar tu curso.
                  Elige la que mejor se adapte al contenido que ofreces.
                </FieldDescription>
              </Field>
            )}
          />
        </div>
        <Controller
          name="description"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                Descripción del curso
              </FieldLabel>

              <textarea
                {...field}
                id={field.name}
                placeholder="Ej: Una introducción al mundo de React"
                aria-invalid={fieldState.invalid}
              />

              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Button type="submit" className="w-full">
          Guardar informacion del curso
        </Button>
      </form>
    </div>
  );
}
