import { GetMyCourses } from '@/actions/GetMyCourses';
import { ListCourses } from '@/components/Shared';
import React from 'react';

export default async function CoursePage() {
  const listCourses = await GetMyCourses();
  return (
    <div>
      <ListCourses title="Mis cursos creados" courses={listCourses} />
    </div>
  );
}
