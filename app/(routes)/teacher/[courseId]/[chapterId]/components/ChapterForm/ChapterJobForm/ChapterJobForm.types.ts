import { Activity } from "@/app/generated/prisma/client";

export interface ChapterJobFormProps {
    activity: Activity;
    courseId: string;
}