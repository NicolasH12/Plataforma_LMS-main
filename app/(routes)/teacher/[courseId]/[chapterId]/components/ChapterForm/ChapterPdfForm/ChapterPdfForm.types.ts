export interface Attachment {
  id: string;
  name: string;
  url: string;
}

export interface ChapterPdfFormProps {
  courseId: string;
  chapterId: string;
  initialAttachments: Attachment[];
}