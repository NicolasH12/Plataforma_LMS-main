import prisma from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

function getStatsPeriod(timestamp: Date) {
  const start = new Date(timestamp);
  start.setUTCHours(0, 0, 0, 0);

  const day = start.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  start.setUTCDate(start.getUTCDate() + diff);
  start.setUTCHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setUTCDate(start.getUTCDate() + 6);
  end.setUTCHours(23, 59, 59, 999);

  return { periodStart: start, periodEnd: end };
}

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

    const accessLogData = events
      .filter((event: any) => (event?.eventType ?? 'access') === 'access')
      .map((event: any) => ({
        userId: dbUser.id,
        courseId: event.courseSlug
          ? courseBySlug.get(event.courseSlug)
          : undefined,
        activityId: event.activityId ?? undefined,
        sessionId: event.sessionId ?? undefined,
      }));

    const created = accessLogData.length
      ? await prisma.accessLog.createMany({
          data: accessLogData,
          skipDuplicates: true,
        })
      : { count: 0 };

    const statsEvents = events.filter(
      (event: any) =>
        (event?.eventType ?? 'access') === 'access' ||
        (event?.eventType ?? 'access') === 'heartbeat' ||
        event?.eventType === 'activityCompleted' ||
        event?.eventType === 'forumPost' ||
        event?.eventType === 'submission',
    );

    const eventsByPeriodAndCourse: Map<
      string,
      {
        timestamp: Date;
        events: any[];
      }
    > = new Map();

    for (const event of statsEvents) {
      const timestamp = event?.timestamp
        ? new Date(event.timestamp)
        : new Date();
      const { periodStart, periodEnd } = getStatsPeriod(timestamp);
      const courseId = event.courseSlug
        ? courseBySlug.get(event.courseSlug)
        : undefined;
      const key = `${dbUser.id}|${courseId ?? 'global'}|${periodStart.toISOString()}`;

      if (!eventsByPeriodAndCourse.has(key)) {
        eventsByPeriodAndCourse.set(key, {
          timestamp,
          events: [],
        });
      }

      const bucket = eventsByPeriodAndCourse.get(key)!;
      bucket.events.push(event);
    }

    for (const [key, bucket] of eventsByPeriodAndCourse) {
      const [userId, courseIdStr, periodStartStr] = key.split('|');
      const courseId = courseIdStr === 'global' ? null : courseIdStr;
      const { periodStart, periodEnd } = getStatsPeriod(bucket.timestamp);

      let heartbeatCount = 0;
      let sessionCount = 0;
      let activityCount = 0;
      let completedCount = 0;
      let forumPostCount = 0;
      let submissionCount = 0;

      for (const event of bucket.events) {
        if (event?.eventType === 'heartbeat') heartbeatCount++;
        if (event?.eventType === 'activityCompleted') completedCount++;
        if (event?.eventType === 'forumPost') forumPostCount++;
        if (event?.eventType === 'submission') submissionCount++;

        if (event?.eventType === 'access') {
          if (event.activityId) {
            activityCount++;
          } else {
            sessionCount++;
          }
        }
      }

      const totalTimeSecond = heartbeatCount * 30;

      if (courseId) {
        await prisma.userActivityStat.upsert({
          where: {
            userId_courseId_periodStart: {
              userId: dbUser.id,
              courseId,
              periodStart,
            },
          },
          create: {
            userId: dbUser.id,
            courseId,
            periodStart,
            periodEnd,
            totalTimeSecond,
            sessionCount,
            activityCount,
            completedCount,
            forumPosts: forumPostCount,
            submissionsCount: submissionCount,
            lastAccessAt: bucket.timestamp,
          },
          update: {
            totalTimeSecond: {
              increment: totalTimeSecond,
            },
            sessionCount: {
              increment: sessionCount,
            },
            activityCount: {
              increment: activityCount,
            },
            completedCount: {
              increment: completedCount,
            },
            forumPosts: {
              increment: forumPostCount,
            },
            submissionsCount: {
              increment: submissionCount,
            },
            lastAccessAt: bucket.timestamp,
          },
        });
      } else {
        const existingStat = await prisma.userActivityStat.findFirst({
          where: {
            userId: dbUser.id,
            courseId: null,
            periodStart,
          },
        });

        if (existingStat) {
          await prisma.userActivityStat.update({
            where: { id: existingStat.id },
            data: {
              totalTimeSecond: {
                increment: totalTimeSecond,
              },
              sessionCount: {
                increment: sessionCount,
              },
              activityCount: {
                increment: activityCount,
              },
              completedCount: {
                increment: completedCount,
              },
              forumPosts: {
                increment: forumPostCount,
              },
              submissionsCount: {
                increment: submissionCount,
              },
              lastAccessAt: bucket.timestamp,
            },
          });
        } else {
          await prisma.userActivityStat.create({
            data: {
              userId: dbUser.id,
              courseId: null,
              periodStart,
              periodEnd,
              totalTimeSecond,
              sessionCount,
              activityCount,
              completedCount,
              forumPosts: forumPostCount,
              submissionsCount: submissionCount,
              lastAccessAt: bucket.timestamp,
            },
          });
        }
      }
    }

    return NextResponse.json({ created: created.count });
  } catch (error) {
    console.error('[ACCESS_LOG]', error);
    return new NextResponse('Internal error', { status: 500 });
  }
}
