"use client";


import { StatusBadge } from "./StatusBadge";
import { SubmissionWithRelations } from "./types";
import { GradeSubmissionModal } from "./GradeSubmissionModal";

interface SubmissionRowProps {
  submission: SubmissionWithRelations;
}

export function SubmissionRow({
  submission,
}: SubmissionRowProps) {
  return (
    <tr className="border-b hover:bg-gray-50">

      <td className="p-4">
        <div className="font-semibold">
          {submission.user.name}
        </div>

        <div className="text-sm text-gray-500">
          {submission.user.email}
        </div>
      </td>

      <td className="p-4">
        <a
          href={submission.fileUrl ?? "#"}
          target="_blank"
          rel="noopener noreferrer"
          className="text-violet-600 hover:underline"
        >
          {submission.fileName}
        </a>
      </td>

      <td className="p-4">
        <StatusBadge status={submission.status} />
      </td>

      <td className="p-4">
        {submission.submittedAt.toLocaleDateString()}
      </td>

      <td className="p-4">
        {submission.score ?? "-"}
      </td>

      <td className="p-4">
        <GradeSubmissionModal submission={submission} />
      </td>

    </tr>
  );
}