'use client';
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
import { Checkbox } from '@/components/ui/checkbox';

import { toast } from 'sonner';
import axios from 'axios';
import { useRouter } from 'next/navigation';

import { ChapterTitleFormProps } from './ChapterTitleForm.types';
import { formSchema } from './ChapterTitleForm.form';
import { EditorDescription } from '@/components/Shared/EditorDescription';

export function ChapterTitleForm(props: ChapterTitleFormProps) {
  const { chapter, courseId } = props;
  const routes = useRouter();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: chapter.title || '',
      description: chapter.description || ' ',
      isFree: chapter.isFree || false,
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      await axios.patch(`/api/course/${courseId}/chapter/${chapter.id}`, {
        title: data.title,
        description: data.description,
        isFree: data.isFree,
      });
      toast('Capitulo modificado');
      routes.refresh();
    } catch (error) {
      console.log(error);
      toast.error('Ups, algo ha salido mal');
    }
  };
  return (
    <div className="p-6 rounded-md bg-white mt-6">
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-4 grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        <Controller
          name="title"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Nombre del capitulo</FieldLabel>
              <Input
                {...field}
                id={field.name}
                placeholder="Ej: Introduccion a la programación"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="description"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                Descripción del capitulo
              </FieldLabel>
              <EditorDescription {...field} />

              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="isFree"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <div className="flex items-center gap-2">
                <Checkbox
                  id={field.name}
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
                <FieldLabel htmlFor={field.name}>
                  Este capitulo es gratuito
                </FieldLabel>
              </div>
              <FieldDescription>
                Los usuarios podrán ver este capitulo sin necesidad de comprar
                el curso.
              </FieldDescription>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <div />

        <Button type="submit" className="w-full">
          Guardar
        </Button>
      </form>
    </div>
  );
}
