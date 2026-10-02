import { Course, Activity } from "@/app/generated/prisma";

export interface CourseCardProps {
  course: Course & {
    activities: Activity[];
  };
}