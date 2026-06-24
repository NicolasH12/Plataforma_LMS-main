import { GetHomeCourses } from '@/actions/GetHomeCourses';
import { ListCourses } from '@/components/Shared';
import React from 'react';

export default async function CoursePage() {
  const listCourses = await GetHomeCourses();
  return (
    <div>
      <ListCourses title="Todos los cursos" courses={listCourses} />
    </div>
  );
}
