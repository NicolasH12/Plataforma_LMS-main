import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";

type QuizAttempt = {
  id: string;
  studentId: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  totalPoints: number;
  maxPoints: number;
  startedAt: Date;
  submittedAt: Date;
  durationSeconds: number;
};

type Student = {
  id: string;
  name: string | null;
  email: string;
  imageUrl: string | null;
};

type StudentResult = {
  student: Student;
  completed: boolean;
  attempt: QuizAttempt | null;
};

interface QuizAttemptsTableProps {
  students: StudentResult[];
  maxScore: number | null;
}

export function QuizAttemptsTable({
  students,
  maxScore,
}: QuizAttemptsTableProps) {
  return (
    <div className="rounded-lg border bg-white overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-secondary-foreground hover:bg-secondary-foreground">
            <TableHead className="font-bold text-white">
              Estudiante
            </TableHead>

            <TableHead className="font-bold text-white">
              Estado
            </TableHead>

            <TableHead className="font-bold text-white">
              Calificación
            </TableHead>

            <TableHead className="font-bold text-white">
              Aciertos
            </TableHead>

            <TableHead className="font-bold text-white">
              Fecha
            </TableHead>

            <TableHead className="font-bold text-white">
              Tiempo
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {students.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={6}
                className="text-center text-muted-foreground py-8"
              >
                No hay estudiantes matriculados en este curso.
              </TableCell>
            </TableRow>
          )}

          {students.map(
            ({ student, completed, attempt }) => {
              return (
                <TableRow key={student.id}>
                  {/* ESTUDIANTE */}
                  <TableCell>
                    <div>
                      <p className="font-medium">
                        {student.name || "Sin nombre"}
                      </p>

                      <p className="text-sm text-muted-foreground">
                        {student.email}
                      </p>
                    </div>
                  </TableCell>

                  {/* ESTADO */}
                  <TableCell>
                    {completed ? (
                      <span className="flex items-center gap-2 text-green-600 font-medium">
                        <CheckCircle2 className="h-4 w-4" />
                        Realizado
                      </span>
                    ) : (
                      <span className="flex items-center gap-2 text-orange-600 font-medium">
                        <XCircle className="h-4 w-4" />
                        Pendiente
                      </span>
                    )}
                  </TableCell>

                  {/* NOTA */}
                  <TableCell>
                    {attempt ? (
                      <div className="font-semibold">
                        {attempt.score.toFixed(2)}
                        <span className="text-muted-foreground font-normal">
                          {" "}
                          / {maxScore ?? attempt.maxPoints}
                        </span>
                      </div>
                    ) : (
                      "—"
                    )}
                  </TableCell>

                  {/* ACIERTOS */}
                  <TableCell>
                    {attempt ? (
                      `${attempt.correctCount}/${attempt.totalQuestions}`
                    ) : (
                      "—"
                    )}
                  </TableCell>

                  {/* FECHA */}
                  <TableCell>
                    {attempt ? (
                      <div className="text-sm">
                        {new Date(
                          attempt.submittedAt
                        ).toLocaleDateString()}
                      </div>
                    ) : (
                      "—"
                    )}
                  </TableCell>

                  {/* TIEMPO */}
                  <TableCell>
                    {attempt ? (
                      <div className="flex items-center gap-1 text-sm">
                        <Clock className="h-4 w-4" />

                        {Math.floor(
                          attempt.durationSeconds / 60
                        )}
                        min
                      </div>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                </TableRow>
              );
            }
          )}
        </TableBody>
      </Table>
    </div>
  );
}