import { GetPurchasedCourses } from '@/actions/getPurcharsedCourses';
import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import prisma from '@/lib/prisma';
import { getOrCreateUser } from '@/lib/user';

async function getCourseGrade(courseId: string, userId: string) {
  // Get all activities for this course
  const activities = await prisma.activity.findMany({
    where: {
      courseId,
    },
  });

  if (activities.length === 0) {
    return null;
  }

  const activityIds = activities.map((a) => a.id);

  // Get submissions for this user in these activities
  const submissions = await prisma.submission.findMany({
    where: {
      userId,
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

  const scaleToFive = totalGrade ? (parseFloat(totalGrade) / 100) * 5 : null;

  return { totalGrade, scaleToFive };
}

export default async function Notas() {
  const courses = await GetPurchasedCourses();
  const dbUser = await getOrCreateUser();

  // Get grades for all courses
  const coursesWithGrades = await Promise.all(
    (courses || []).map(async (course) => {
      const grade = await getCourseGrade(course.id, dbUser.id);
      return { ...course, grade };
    }),
  );

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Mis Notas</h1>

      <div className="space-y-4">
        {coursesWithGrades && coursesWithGrades.length > 0 ? (
          coursesWithGrades.map((course) => (
            <Table className="mb-4 w-full  shadow-md " key={course.id}>
              <TableHeader className="bg-secondary-foreground">
                <TableRow className="hover:bg-secondary-foreground">
                  <TableHead className="font-extrabold text-2xl text-white">
                    Nombre Curso
                  </TableHead>
                  <TableHead className="font-extrabold text-2xl text-white text-right">
                    Nota
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <Link href={`/notas/${course.id}`} className="inline-block">
                    <TableCell className=" hover:underline font-bold">
                      {course.title}
                    </TableCell>
                  </Link>
                  <TableCell className="text-right font-bold">
                    {course.grade?.totalGrade
                      ? `${course.grade.totalGrade}`
                      : '—'}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          ))
        ) : (
          <p className="flex items-center justify-center text-lg">
            No estás inscrito en ningún curso.
          </p>
        )}
      </div>
    </div>
  );
}
