import { Prisma } from "@/app/generated/prisma";

export type SubmissionWithRelations = Prisma.SubmissionGetPayload<{
  include: {
    user: true;
    activity: true;
  };
}>;