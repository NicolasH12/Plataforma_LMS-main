import prisma from '@/lib/prisma';
import { auth, clerkClient } from '@clerk/nextjs/server';
import { getOrCreateUserByClerkId } from '@/lib/user';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    const { courseName, slug } = await req.json();

    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // Resolve clerk user details to upsert into our User table
    const clerk = await clerkClient();
    const clerkUser = await clerk.users.getUser(userId);
    const email = clerkUser.emailAddresses[0]?.emailAddress ?? userId;
    const name =
      `${clerkUser.firstName ?? ''} ${clerkUser.lastName ?? ''}`.trim() ||
      email;
    const avatarUrl = clerkUser.imageUrl ?? undefined;

    const dbUser = await getOrCreateUserByClerkId(userId, {
      email,
      name,
      avatarUrl,
    });

    const course = await prisma.course.create({
      data: {
        teacherId: dbUser.id,
        title: courseName,
        slug,
      },
    });

    return NextResponse.json(course);
  } catch (error) {
    console.error('[COURSE]', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}