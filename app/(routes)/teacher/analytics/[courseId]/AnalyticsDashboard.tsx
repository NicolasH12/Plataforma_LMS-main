'use client';

import { useState } from 'react';
import { StudentAnalytics } from './StudentAnalytics';
import { GlobalAnalytics } from './GlobalAnalytics';
import { Separator } from '@/components/ui/separator';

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

  return (
    <div>
      <GlobalAnalytics students={students} />
      <Separator className="my-6" />

      <StudentAnalytics
        students={students}
        selectedStudentId={selectedStudentId}
        onSelectStudent={setSelectedStudentId}
      />
    </div>
  );
}
