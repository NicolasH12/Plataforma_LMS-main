'use client';

import { TrendingUp } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  type ChartConfig,
} from '@/components/ui/chart';

type StudyTimePoint = {
  week: string;
  totalTimeSecond: number;
};

type StudyTimeAreaChartProps = {
  data: StudyTimePoint[];
  studentName?: string;
};

const chartConfig = {
  totalTimeSecond: {
    label: 'Tiempo de estudio',
    color: 'var(--chart-2)',
  },
} satisfies ChartConfig;

function formatSeconds(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  return `${minutes}m`;
}

function CustomTooltip(props: any) {
  const { active, payload } = props;

  if (active && payload && payload.length) {
    const value = payload[0].value;
    return (
      <div className="rounded-lg border border-border bg-background p-2 shadow-md">
        <p className="text-sm font-medium text-foreground">
          Tiempo de estudio: {formatSeconds(value)}
        </p>
      </div>
    );
  }

  return null;
}

export function StudyTimeAreaChart({
  data,
  studentName,
}: StudyTimeAreaChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tiempo de estudio por semana</CardTitle>
        <CardDescription>
          {studentName
            ? `Evolución semanal de ${studentName}`
            : 'Selecciona un estudiante'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <AreaChart data={data} margin={{ left: 12, right: 12 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="week"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => formatSeconds(Number(value))}
            />
            <ChartTooltip cursor={false} content={<CustomTooltip />} />
            <Area
              dataKey="totalTimeSecond"
              type="monotone"
              fill="var(--color-totalTimeSecond)"
              fillOpacity={0.3}
              stroke="var(--color-totalTimeSecond)"
              strokeWidth={2}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 leading-none font-medium">
          Total de tiempo acumulado por semana{' '}
          <TrendingUp className="h-4 w-4" />
        </div>
        <div className="leading-none text-muted-foreground">
          {studentName
            ? `Mostrando el tiempo de estudio para ${studentName}`
            : 'Selecciona un estudiante'}
        </div>
      </CardFooter>
    </Card>
  );
}
