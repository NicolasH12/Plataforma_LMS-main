import prisma from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

type AccessLogPayload = {
  courseSlug: string;
  activityId?: string;
  pathname?: string;
  sessionId: string;
};

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const body = await req.json();
    const events = Array.isArray(body?.events) ? body.events : [];

    if (!events.length) {
      return NextResponse.json({ created: 0 });
    }

    const dbUser = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!dbUser) {
      return new NextResponse('User not found', { status: 404 });
    }

    const rawCourseSlugs = events.map((event: unknown): string | undefined => {
      if (typeof event !== 'object' || event === null) {
        return undefined;
      }

      const slug = (event as { courseSlug?: unknown }).courseSlug;
      return typeof slug === 'string' ? slug : undefined;
    });

    const filteredCourseSlugs = rawCourseSlugs.filter(
      (slug: any): slug is string => typeof slug === 'string',
    );

    const courseSlugs: string[] = Array.from(new Set(filteredCourseSlugs));

    const courses = courseSlugs.length
      ? await prisma.course.findMany({
          where: { slug: { in: courseSlugs } },
          select: { id: true, slug: true },
        })
      : [];

    const courseBySlug = new Map(
      courses.map((course) => [course.slug, course.id]),
    );

    const preparedEvents = events.map((event: any) => ({
      userId: dbUser.id,
      courseId: event.courseSlug
        ? courseBySlug.get(event.courseSlug)
        : undefined,
      activityId: event.activityId ?? undefined,
      sessionId: event.sessionId ?? undefined,
    }));

    const created = await prisma.accessLog.createMany({
      data: preparedEvents,
      skipDuplicates: true,
    });

    return NextResponse.json({ created: created.count });
  } catch (error) {
    console.error('[ACCESS_LOG]', error);
    return new NextResponse('Internal error', { status: 500 });
  }
}
