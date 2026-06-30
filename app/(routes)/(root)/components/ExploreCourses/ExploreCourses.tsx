'use client';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

export function ExploreCourses() {
  const route = useRouter();
  return (
    <div>
      <div className="my-4 mx-6 border rounded-lg bg-white">
        <div className="grid grid-cols-1 md:grid-cols-[60%_40%] gap-4">
          <div className="p-6 flex flex-col gap-3">
            <h1 className=" text-4xl font-semibold">
              Explora tus cursos 👋
            </h1>
            <p className="text-balance max-w-2xl">
              Descubre el contenido de tus cursos y accede a los recursos que necesitas para aprender de manera efectiva. Explora las lecciones, actividades y materiales disponibles para mejorar tu experiencia educativa.
            </p>
            <Button className="w-fit" onClick={() => route.push('/courses')}>
              Empezar a aprender
            </Button>
          </div>
          <div className="flex items-end">
            <Image
              src="/explore.png"
              alt="explora tus cursos"
              width={300}
              height={200}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
