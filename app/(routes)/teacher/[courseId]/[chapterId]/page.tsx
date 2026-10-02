
import prisma from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { getOrCreateUserByClerkId } from '@/lib/user';
import { ChapterForm } from './components';

export default async function ChapterPage({
  params,
}: {
  params: Promise<{
    courseId: string;
    chapterId: string;
  }>;
}) {
  const { courseId, chapterId } = await params;
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    return <p>No tienes permiso para ver este capítulo</p>;
  }

  const dbUser = await getOrCreateUserByClerkId(clerkId);

  if (!dbUser) {
    return <p>No tienes permiso para ver este capítulo</p>;
  }

  const chapter = await prisma.activity.findFirst({
    where: {
      id: chapterId,
      courseId,
    },
    include: {
      attachments: true,
    },
  });

  if (!chapter) {
    return <p>Este capítulo no existe</p>;
  }

  return (
    <div className="m-6">
      <ChapterForm
        chapter={chapter}
        courseId={courseId}
      />
    </div>
  );
}
