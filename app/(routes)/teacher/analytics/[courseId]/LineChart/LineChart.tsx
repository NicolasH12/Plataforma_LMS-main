'use client';

import { TrendingUp } from 'lucide-react';
import { CartesianGrid, Line, LineChart, XAxis } from 'recharts';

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
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';

type ChartPoint = {
  date: string;
  accesses: number;
};

type ChartLineLinearProps = {
  data: ChartPoint[];
  studentName?: string;
};

export const description = 'A linear line chart';

const chartConfig = {
  accesses: {
    label: 'Accesos',
    color: 'var(--chart-1)',
  },
} satisfies ChartConfig;

function normalizeDateKey(value: string) {
  const trimmedValue = value.trim();

  const isoMatch = trimmedValue.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  }

  const slashMatch = trimmedValue.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (slashMatch) {
    const [, day, month, year] = slashMatch;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }

  return trimmedValue;
}

export function ChartLineLinear({ data, studentName }: ChartLineLinearProps) {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const chartData = Array.from({ length: daysInMonth }, (_, index) => {
    const day = index + 1;
    const currentDate = new Date(currentYear, currentMonth, day);
    const dateKey = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
    const existingPoint = data.find(
      (item) => normalizeDateKey(item.date) === dateKey,
    );

    return {
      date: String(day),
      accesses: existingPoint?.accesses ?? 0,
    };
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Accesos del estudiante</CardTitle>
        <CardDescription>
          {studentName
            ? `Historial de acceso de ${studentName}`
            : 'Selecciona un estudiante'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <LineChart
            accessibilityLayer
            data={chartData}
            margin={{
              left: 12,
              right: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Line
              dataKey="accesses"
              type="linear"
              stroke="var(--color-accesses)"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 leading-none font-medium">
          Seguimiento de accesos por día <TrendingUp className="h-4 w-4" />
        </div>
        <div className="leading-none text-muted-foreground">
          {studentName
            ? `Mostrando accesos para ${studentName}`
            : 'Selecciona un estudiante'}
        </div>
      </CardFooter>
    </Card>
  );
}
