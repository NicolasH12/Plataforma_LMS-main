'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { TrendingUp } from 'lucide-react';

type Item = {
  name: string;
  completedCount: number;
};

type Props = {
  data: Item[];
};

const chartConfig = {
  completedCount: { label: 'Completadas', color: 'var(--chart-2)' },
} satisfies ChartConfig;

export function ChartBar({ data }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Actividades completadas</CardTitle>
        <CardDescription>
          Comparativa de actividades completadas por estudiante
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <BarChart accessibilityLayer data={data} margin={{ top: 20 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="name"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
            />
            <YAxis hide />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Bar
              dataKey="completedCount"
              fill="var(--color-completedCount)"
              fillOpacity={0.3}
              radius={8}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 leading-none font-medium">
          Seguimiento de Actividades Completadas
          <TrendingUp className="h-4 w-4" />
        </div>
        <div className="leading-none text-muted-foreground">
          {`Mostrando ${data.length} estudiantes`}
        </div>
      </CardFooter>
    </Card>
  );
}
