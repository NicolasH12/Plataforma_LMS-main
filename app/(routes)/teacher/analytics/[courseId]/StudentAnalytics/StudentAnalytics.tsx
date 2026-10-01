'use client';

import { useMemo } from 'react';
import { SearchStudent } from '../SearchStudent/SearchStudent';
import { ChartLineLinear } from '../LineChart/LineChart';
import { StudyTimeAreaChart } from '../AreaChart/AreaChart';
import { CardAnalytics } from '../CardAnalytics/CardAnalytics';

type StudentChartItem = {
  date: string;
  accesses: number;
};

type StudyTimeChartItem = {
  week: string;
  totalTimeSecond: number;
};

type StudentMetrics = {
  totalTimeSecond: number;
  sessionCount: number;
  activityCount: number;
  submissionsCount: number;
};

type StudentWithChart = {
  id: string;
  name: string;
  chartData: StudentChartItem[];
  studyTimeData: StudyTimeChartItem[];
  metrics: StudentMetrics;
};

type Props = {
  students: StudentWithChart[];
  selectedStudentId: string;
  onSelectStudent: (id: string) => void;
};

export function StudentAnalytics({
  students,
  selectedStudentId,
  onSelectStudent,
}: Props) {
  const selectedStudent = useMemo(
    () =>
      students.find((student) => student.id === selectedStudentId) ??
      students[0],
    [selectedStudentId, students],
  );

  return (
    <div className="space-y-6  p-2 ">
      <div className="my-4 rounded-4xl bg-card-foreground  p-3 flex shadow-md items-center justify-center">
        <h1 className="text-2xl font-semibold text-white">
          Analítica del estudiante
        </h1>
      </div>
      <SearchStudent
        students={students}
        value={selectedStudent?.name ?? 'Seleccionar estudiante'}
        onSelect={onSelectStudent}
      />

      <div className="flex gap-4 w-full">
        <CardAnalytics
          title="Tiempo total"
          description="Tiempo total de estudio en horas"
          content={`${Math.round(
            (selectedStudent?.metrics.totalTimeSecond ?? 0) / 3600,
          )} h`}
        />

        <CardAnalytics
          title="Sesiones"
          description="Número total de sesiones"
          content={`${selectedStudent?.metrics.sessionCount ?? 0}`}
        />

        <CardAnalytics
          title="Actividades"
          description="Número de actividades del curso"
          content={`${selectedStudent?.metrics.activityCount ?? 0}`}
        />

        <CardAnalytics
          title="Entregas"
          description="Número de entregas realizadas"
          content={`${selectedStudent?.metrics.submissionsCount ?? 0}`}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <ChartLineLinear
          data={selectedStudent?.chartData ?? []}
          studentName={selectedStudent?.name}
        />

        <StudyTimeAreaChart
          data={selectedStudent?.studyTimeData ?? []}
          studentName={selectedStudent?.name}
        />
      </div>
    </div>
  );
}
