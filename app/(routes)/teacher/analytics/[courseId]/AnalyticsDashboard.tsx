'use client';

import { useMemo, useState } from 'react';
import { SearchStudent } from './SearchStudent';
import { ChartLineLinear } from './LineChart';
import { StudyTimeAreaChart } from './AreaChart';

type StudentChartItem = {
  date: string;
  accesses: number;
};

type StudyTimeChartItem = {
  week: string;
  totalTimeSecond: number;
};

type StudentWithChart = {
  id: string;
  name: string;
  chartData: StudentChartItem[];
  studyTimeData: StudyTimeChartItem[];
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
