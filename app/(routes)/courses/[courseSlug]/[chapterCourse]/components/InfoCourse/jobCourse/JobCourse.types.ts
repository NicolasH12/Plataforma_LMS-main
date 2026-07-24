import { Activity } from "@/app/generated/prisma";

export interface JobCourseProps {
  activity: Activity;
  userId: string;
}