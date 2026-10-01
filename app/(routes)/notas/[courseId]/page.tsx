import prisma from '@/lib/prisma';
import { currentUser } from '@clerk/nextjs/server';
import { getOrCreateUser } from '@/lib/user';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { BookOpenCheck, BookText, Check, X } from 'lucide-react';

type Props = {
  params: { courseId: string };
};

export default async function CourseNotasPage({ params }: Props) {
  const { courseId } = await params;

  const user = await currentUser();
  if (!user?.id) return redirect('/login');

  const dbUser = await getOrCreateUser();

  // Verify enrollment
  const enrollment = await prisma.enrollment.findUnique({
    where: {
      userId_courseId: {
        userId: dbUser.id,
        courseId,
      },
    },
  });

  if (!enrollment) {
    return (
      <div className="p-8">
        <p>No estás inscrito en este curso.</p>
        <Link href="/notas">Volver a cursos</Link>
      </div>
    );
  }

  // Get all activities for this course
  const activities = await prisma.activity.findMany({
    where: {
      courseId,
    },
    orderBy: {
      position: 'asc',
    },
  });

  const activityIds = activities.map((a) => a.id);

  // Get submissions for this user in these activities
  const submissions = await prisma.submission.findMany({
    where: {
      userId: dbUser.id,
      activityId: {
        in: activityIds,
      },
    },
  });

  // Create a map for quick lookup
  const submissionMap = new Map(submissions.map((s) => [s.activityId, s]));

  // Calculate total grade
  const gradedActivities = activities.filter((activity) => {
    const submission = submissionMap.get(activity.id);
    return submission?.score != null;
  });

  const totalGrade =
    activities.length > 0
      ? (
          gradedActivities.reduce((sum, activity) => {
            const submission = submissionMap.get(activity.id);
            return sum + (submission?.score ?? 0);
          }, 0) / activities.length
        ).toFixed(2)
      : null;

  return (
    <div className="p-8">
      <div className="mt-6">
        <Link href="/notas">
          <Button>
            <Link href="/notas">← Volver a cursos</Link>
          </Button>
        </Link>
      </div>
      <h1 className="text-3xl font-bold mb-6">Actividades del curso</h1>

      <div className="rounded-lg border bg-white overflow-hidden">
        <Table className="w-full table-fixed">
          <TableHeader className="bg-secondary-foreground">
            <TableRow className="hover:bg-secondary-foreground">
              <TableHead className="font-bold text-white">
                Nombre de la Actividad
              </TableHead>
              <TableHead className="font-bold text-white">Estado</TableHead>
              <TableHead className="font-bold text-white">
                Calificación
              </TableHead>
              <TableHead className="font-bold text-white">Rango</TableHead>
              <TableHead className="font-bold text-white">
                Retroalimentación
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {activities.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center text-muted-foreground"
                >
                  No hay actividades en este curso.
                </TableCell>
              </TableRow>
            )}

            {activities.map((activity) => {
              const submission = submissionMap.get(activity.id);
              const scoreInFive = submission?.score
                ? ((submission.score / (activity.maxScore ?? 100)) * 5).toFixed(
                    2,
                  )
                : null;

              return (
                <TableRow key={activity.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-1">
                      <BookText />
                      {activity.title}
                    </div>
                  </TableCell>
                  <TableCell>
                    {submission ? (
                      <span className="capitalize text-sm flex items-center">
                        {submission.status.toLowerCase()}
                        <Check />
                      </span>
                    ) : (
                      <span className="text-orange-600 text-sm flex items-center">
                        No entregada
                        <X />
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="font-semibold">
                    {submission?.score != null ? submission.score : '—'}
                  </TableCell>
                  <TableCell>
                    {scoreInFive ? (
                      <span className="font-semibold">{scoreInFive}/5.00</span>
                    ) : (
                      '—'
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground w-full wrap-break-word whitespace-normal">
                    {submission?.feedback ?? '—'}
                  </TableCell>
                </TableRow>
              );
            })}

            {/* Total row */}
            {totalGrade !== null && (
              <TableRow className="bg-slate-100 font-bold">
                <TableCell colSpan={2}>
                  <div className="flex items-center gap-1">
                    <BookOpenCheck />
                    Nota Total del Curso
                  </div>
                </TableCell>
                <TableCell>{totalGrade}</TableCell>
                <TableCell></TableCell>
                <TableCell></TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
