'use client';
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
              Bienvenido a tu plataforma LMS👋
            </h1>
            <p className="text-balance max-w-2xl">
              Este Sistema de Gestión del Aprendizaje (LMS) es un proyecto del
              Semillero de Investigación de la Universidad de Cundinamarca
              <span className="text-green-900 font-semibold"> InfoSoft</span>.
              Proporciona un entorno virtual para gestionar cursos y
              actividades, e incorpora analítica de aprendizaje y predicción del
              rendimiento académico para fortalecer el proceso educativo.
            </p>
          </div>
          <div className="flex items-center">
            <Image
              src="/images.png"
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
