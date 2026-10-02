import { currentUser } from '@clerk/nextjs/server';
import prisma from './prisma';
import { Role, User } from '@/app/generated/prisma';

/**
 * Obtiene el usuario de la base de datos a partir de la sesión de Clerk.
 * Si el usuario no existe en la DB, lo crea automáticamente.
 * Lanza un error si no hay sesión activa.
 */
export async function getOrCreateUser(): Promise<User> {
  const clerkUser = await currentUser();

  if (!clerkUser) {
    throw new Error('Usuario no autenticado');
  }

  const email =
    clerkUser.emailAddresses[0]?.emailAddress ?? '';
  const name =
    `${clerkUser.firstName ?? ''} ${clerkUser.lastName ?? ''}`.trim() ||
    email;
  const avatarUrl = clerkUser.imageUrl ?? null;

  const user = await prisma.user.upsert({
    where: { clerkId: clerkUser.id },
    update: {
      email,
      name,
      avatarUrl,
    },
    create: {
      clerkId: clerkUser.id,
      email,
      name,
      avatarUrl,
      role: Role.ESTUDIANTE,
    },
  });

  return user;
}

/**
 * Obtiene el usuario DB a partir de un clerkId (string).
 * Útil en API routes donde ya tienes el userId de Clerk.
 */
export async function getOrCreateUserByClerkId(
  clerkId: string,
  opts?: { email?: string; name?: string; avatarUrl?: string },
): Promise<User> {
  const user = await prisma.user.upsert({
    where: { clerkId },
    update: {
      ...(opts?.email ? { email: opts.email } : {}),
      ...(opts?.name ? { name: opts.name } : {}),
      ...(opts?.avatarUrl !== undefined ? { avatarUrl: opts.avatarUrl } : {}),
    },
    create: {
      clerkId,
      email: opts?.email ?? clerkId,
      name: opts?.name ?? clerkId,
      avatarUrl: opts?.avatarUrl ?? null,
      role: Role.ESTUDIANTE,
    },
  });

  return user;
}
