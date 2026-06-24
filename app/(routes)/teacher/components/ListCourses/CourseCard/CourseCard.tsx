import { title } from 'node:process';
import { CourseCardProps } from './CourseCard.type';
import Image from 'next/image';
import { ChartNoAxesColumn, DollarSign } from 'lucide-react';
import { Actions } from './Actions';

export function CourseCard(props: CourseCardProps) {
  const { course } = props;
  const { id, title, price, level, imageUrl, description, ispublished } =
    course;
  return (
    <div className="relative">
      <div className="flex flex-col items-center justify-between gap-4 lg:flex-row">
        <div className="flex flex-col items-start gap-4 lg:flex-row">
          <Image
            src={imageUrl || '/defaultImg.png'}
            alt="curso"
            width={300}
            height={200}
            className="rounded-md max-w-52"
          />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-medium">{title}</h2>
              {ispublished ? (
                <span className="inline-block bg-emerald-300 text-emerald-600 text-xs font-medium px-2 py-1 rounded-md mt-1">
                  Publicado
                </span>
              ) : (
                <span className="inline-block bg-gray-100 text-gray-600 text-xs font-medium px-2 py-1 rounded-md mt-1">
                  Sin publicado
                </span>
              )}
            </div>

            {description && (
              <p className="text-gray-400 w-full max-w-lg line-clamp-1 text-sm">
                {description}
              </p>
            )}

            <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className=" flex gap-1 items-center text-sm mt-2">
                <DollarSign className="w-4 h-4 text-gray-400" />
                <span className="text-gray-400">precio</span>
                <span className="font-semibold">{price || 0}</span>
              </div>

              <div className="flex gap-1 items-center text-sm mt-2">
                <ChartNoAxesColumn className="w-4 h-4 text-gray-400" />
                <span className="text-gray-400">nivel</span>
                <span className="font-semibold">{level || 'principiante'}</span>
              </div>
            </div>
          </div>
        </div>

        <Actions courseId={id} />
      </div>
    </div>
  );
}
