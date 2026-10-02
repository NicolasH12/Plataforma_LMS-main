'use server';

import { revalidatePath } from 'next/cache';
import prisma from '@/lib/prisma';
import { Role } from '@/app/generated/prisma';

export async function updateUserAdmin(formData: FormData) {
  const userId = String(formData.get('userId') ?? '').trim();
  const name = String(formData.get('name') ?? '').trim();
  const roleValue = String(formData.get('role') ?? 'ESTUDIANTE').trim();
  const isActive = formData.get('isActive') === 'on';

  if (!userId) {
    throw new Error('Se requiere un usuario válido');
  }

  const role =
    roleValue === 'ADMIN' ||
    roleValue === 'PROFESOR' ||
    roleValue === 'ESTUDIANTE'
      ? roleValue
      : Role.ESTUDIANTE;

  await prisma.user.update({
    where: { id: userId },
    data: {
      name: name || 'Sin nombre',
      role: role as Role,
      isActive,
    },
  });

  revalidatePath('/admin');
}
