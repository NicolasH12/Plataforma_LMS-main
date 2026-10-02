import { SubmissionRow } from "./SubmissionRow";
import { SubmissionWithRelations } from "./types";

interface SubmissionTableProps {
  submissions: SubmissionWithRelations[];
}

export function SubmissionTable({
  submissions,
}: SubmissionTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border bg-white shadow">

      <table className="w-full">

        <thead className="bg-gray-100">

          <tr>

            <th className="p-4 text-left">
              Estudiante
            </th>

            <th className="p-4 text-left">
              Archivo
            </th>

            <th className="p-4 text-left">
              Estado
            </th>

            <th className="p-4 text-left">
              Fecha
            </th>

            <th className="p-4 text-left">
              Nota
            </th>

            <th className="p-4 text-left">
              Acción
            </th>

          </tr>

        </thead>

        <tbody>

          {submissions.map((submission) => (
            <SubmissionRow
              key={submission.id}
              submission={submission}
            />
          ))}

        </tbody>

      </table>

    </div>
  );
}