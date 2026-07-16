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

export function FormChapterName(props: FormChapterNameProps) {
  const { idCourse, setShowInputChapter } = props;
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      await axios.post(`/api/course/${idCourse}/chapter`, {
        title: data.title,
      });
      toast('Trabajo creado 🎉');
      setShowInputChapter(false);
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error('ups, algo ha ido mal');
    }
  };
  return (
    <div className="">
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <Controller
          name="title"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <Input
                {...field}
                id={field.name}
                placeholder="Ej: Tarea/Trabajo creacion de un proyecto"
                aria-invalid={fieldState.invalid}
              />
              <FieldDescription>
                Este sera el nombre que tendra el trabajo.
              </FieldDescription>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Button
          type="submit"
          className="w-full"
          disabled={!form.formState.isValid}
        >
          Crear
        </Button>
      </form>
    </div>
  );
}
