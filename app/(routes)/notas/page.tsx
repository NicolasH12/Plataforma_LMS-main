import { GetPurchasedCourses } from '@/actions/getPurcharsedCourses';
import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import prisma from '@/lib/prisma';
import { getOrCreateUser } from '@/lib/user';

async function getCourseGrade(courseId: string, userId: string) {
  // 1. Obtener todas las actividades del curso
  const activities = await prisma.activity.findMany({
    where: {
      courseId,
    },
  });

  if (activities.length === 0) {
    return null;
  }

  const activityIds = activities.map((a) => a.id);

  // 2. Obtener los intentos/entregas del usuario para estas actividades usando `userId`
  const quizAttempts = await prisma.quizAttempt.findMany({
    where: {
      studentId: userId, // ✅ Usamos el parámetro userId de la función
      activityId: {
        in: activityIds,
      },
    },
  });

  // 3. Crear mapa para búsqueda rápida por ID de actividad
  const quizAttemptMap = new Map(
    quizAttempts.map((attempt) => [attempt.activityId, attempt])
  );

  // 4. Filtrar actividades que tengan nota/puntaje registrado
  const gradedActivities = activities.filter((activity) => {
    const attempt = quizAttemptMap.get(activity.id);
    return attempt?.score != null;
  });

  // 5. Calcular promedio general
  const totalGrade =
    activities.length > 0 && gradedActivities.length > 0
      ? (
          gradedActivities.reduce((sum, activity) => {
            const attempt = quizAttemptMap.get(activity.id);
            return sum + (attempt?.score ?? 0);
          }, 0) / activities.length
        ).toFixed(2)
      : null;

  const scaleToFive = totalGrade ? (parseFloat(totalGrade) / 100) * 5 : null;

  return { totalGrade, scaleToFive };
}

export default async function Notas() {
  const courses = await GetPurchasedCourses();
  const dbUser = await getOrCreateUser();

  if (!dbUser) {
    return (
      <div className="p-8">
        <p className="text-center text-lg">Debes iniciar sesión para ver tus notas.</p>
      </div>
    );
  }

  // Obtener notas para todos los cursos del usuario
  const coursesWithGrades = await Promise.all(
    (courses || []).map(async (course) => {
      const grade = await getCourseGrade(course.id, dbUser.id);
      return { ...course, grade };
    })
  );

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Mis Notas</h1>

      <div className="space-y-4">
        {coursesWithGrades && coursesWithGrades.length > 0 ? (
          coursesWithGrades.map((course) => (
            <Table className="mb-4 w-full shadow-md border rounded-md" key={course.id}>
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
                  <TableCell className="font-bold">
                    <Link
                      href={`/notas/${course.id}`}
                      className="hover:underline text-primary"
                    >
                      {course.title}
                    </Link>
                  </TableCell>
                  <TableCell className="text-right font-bold">
                    {course.grade?.totalGrade
                      ? `${course.grade.totalGrade}%`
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
