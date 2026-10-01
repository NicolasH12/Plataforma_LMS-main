'use client';

import { ChartLineLinear } from '../LineChart/LineChart';
import { ChartBar } from '../BarChart/BarChart';
import { CardAnalytics } from '../CardAnalytics';

type StudentChartItem = {
  date: string;
  accesses: number;
};

type StudentWithChart = {
  id: string;
  name: string;
  chartData: StudentChartItem[];
  metrics?: any;
};

type Props = {
  students: StudentWithChart[];
};

export function GlobalAnalytics({ students }: Props) {
  const series = students.map((s) => ({ name: s.name, data: s.chartData }));

  const completedData = students.map((s) => ({
    name: s.name,
    completedCount: s.metrics?.submissionsCount ?? 0,
  }));

  return (
    <div>
      <div className="my-4 rounded-4xl items-center justify-center bg-card-foreground p-3 flex shadow-md">
        <h1 className="text-2xl font-semibold  text-white">
          Analítica del curso
        </h1>
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="flex  flex-col items-center justify-center gap-3">
          <CardAnalytics
            title="Total Estudiantes"
            description="Número total de estudiantes en el curso"
            content={`${students.length ?? 0}`}
          />
          <CardAnalytics
            title="Total de entregas"
            description="Número total de actividades entregadas por los estudiantes"
            content={`${students.reduce((acc, s) => acc + (s.metrics?.submissionsCount ?? 0), 0)}`}
          />
        </div>

        <ChartLineLinear series={series} />
        <ChartBar data={completedData} />
      </div>
    </div>
  );
}

export default GlobalAnalytics;
