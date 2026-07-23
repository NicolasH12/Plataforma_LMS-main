import prisma from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { AnalyticsDashboard } from './AnalyticsDashboard';

export default async function CourseAnalyticsPage({
  params,
}: {
  params: { courseId: string };
}) {
  const { courseId } = await params;
  const { userId } = await auth();

  if (!userId) {
    return <p>No tienes permiso para ver esta analítica.</p>;
  }

  const dbUser = await prisma.user.findUnique({
    where: { clerkId: userId },
  });

  if (!dbUser) {
    return <p>Usuario no encontrado.</p>;
  }

  const course = await prisma.course.findUnique({
    where: {
      id: courseId,
      teacherId: dbUser.id,
    },
  });

  if (!course) {
    return <p>Este curso no existe.</p>;
  }

  const enrollments = await prisma.enrollment.findMany({
    where: {
      courseId: course.id,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  const students = enrollments.map((e) => ({
    id: e.user.id,
    name: e.user.name,
    chartData: [] as Array<{ date: string; accesses: number }>,
    studyTimeData: [] as Array<{ week: string; totalTimeSecond: number }>,
  }));

  for (const student of students) {
    const logs = await prisma.accessLog.findMany({
      where: {
        userId: student.id,
        courseId: course.id,
      },
      orderBy: {
        accessedAt: 'asc',
      },
      select: {
        accessedAt: true,
      },
    });

    const grouped = logs.reduce<Record<string, number>>((acc, log) => {
      const date = new Date(log.accessedAt).toLocaleDateString('es-ES');
      acc[date] = (acc[date] ?? 0) + 1;
      return acc;
    }, {});

    student.chartData = Object.entries(grouped).map(([date, accesses]) => ({
      date,
      accesses,
    }));

    const activityStats = await prisma.userActivityStat.findMany({
      where: {
        userId: student.id,
        courseId: course.id,
      },
      orderBy: {
        periodStart: 'asc',
      },
      select: {
        periodStart: true,
        periodEnd: true,
        totalTimeSecond: true,
      },
    });

    student.studyTimeData = activityStats.map((stat) => ({
      week: `${new Date(stat.periodStart).toLocaleDateString('es-ES')} - ${new Date(stat.periodEnd).toLocaleDateString('es-ES')}`,
      totalTimeSecond: stat.totalTimeSecond,
    }));
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold text-slate-900">
        Analítica de {course.title}
      </h1>
      <AnalyticsDashboard students={students} />
    </div>
  );
}
