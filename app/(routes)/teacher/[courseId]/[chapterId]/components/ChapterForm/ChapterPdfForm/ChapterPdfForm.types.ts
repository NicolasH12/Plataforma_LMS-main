import { Attachment as PrismaAttachment } from "@prisma/client";

// Reexportamos el tipo de Prisma o lo definimos localmente
export type Attachment = PrismaAttachment;

export interface ChapterPdfFormProps {
  courseId: string;
  chapterId: string;
  initialAttachments: Attachment[];
}