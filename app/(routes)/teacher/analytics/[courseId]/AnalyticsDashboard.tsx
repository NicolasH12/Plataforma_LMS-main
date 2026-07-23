'use client';

import { useMemo, useState } from 'react';
import { SearchStudent } from './SearchStudent';
import { ChartLineLinear } from './LineChart';
import { StudyTimeAreaChart } from './AreaChart';
import { CardAnalytics } from './CardAnalytics';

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

type AnalyticsDashboardProps = {
  students: StudentWithChart[];
};

export function AnalyticsDashboard({ students }: AnalyticsDashboardProps) {
  const [selectedStudentId, setSelectedStudentId] = useState(
    students[0]?.id ?? '',
  );

  const selectedStudent = useMemo(
    () =>
      students.find((student) => student.id === selectedStudentId) ??
      students[0],
    [selectedStudentId, students],
  );

  return (
    <div className="space-y-6">
      <SearchStudent
        students={students}
        value={selectedStudent?.name ?? ''}
        onSelect={setSelectedStudentId}
      />
      <div className="flex gap-4 w-full flex-space-around ">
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
