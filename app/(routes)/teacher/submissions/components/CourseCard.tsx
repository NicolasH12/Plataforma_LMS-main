"use client";

import Link from "next/link";
import { BookOpen } from "lucide-react";

import { Button } from "@/components/ui/button";

import { CourseCardProps } from "./CourseCard.types";

export function CourseCard({
  course,
}: CourseCardProps) {

  return (

    <div className="border rounded-xl shadow-sm bg-white p-6">

      <div className="flex items-center gap-3 mb-4">

        <BookOpen className="text-violet-600" />

        <h2 className="text-xl font-semibold">
          {course.title}
        </h2>

      </div>

      <p className="text-sm text-gray-500 mb-6">
        {course.activities.length} actividades
      </p>

      <Link href={`/teacher/submissions/${course.id}`}>

        <Button className="w-full">

          Ver entregas

        </Button>

      </Link>

    </div>

  );
}