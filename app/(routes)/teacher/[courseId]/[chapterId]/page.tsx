import prisma from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { getOrCreateUserByClerkId } from '@/lib/user';
import { ChapterForm } from './components';

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ courseId: string; chapterId: string }>;
}) {
  const { courseId, chapterId } = await params;
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    return <p>No tienes permiso para ver este capitulo</p>;
  }

  const dbUser = await getOrCreateUserByClerkId(clerkId as string);
  if (!dbUser) {
    return <p>No tienes permiso para ver este capitulo</p>;
  }

  const chapter = await prisma.activity.findUnique({
    where: {
      id: chapterId,
      courseId: courseId,
    },
  });
  console.log("========== ACTIVITY ==========");
  console.log(chapter);

  if (!chapter) {
    return <p>Este capitulo no existe</p>;
  }
  return (
    <div className="m-6">
      <ChapterForm chapter={chapter} courseId={courseId} />
    </div>
  );
}
