import { columns, DataTable } from './components';

import { currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getOrCreateUser } from '@/lib/user';
import { ShieldUser } from 'lucide-react';

export default async function AdminPage() {
  const clerkUser = await currentUser();

  if (!clerkUser) {
    redirect('/sign-in');
  }

  const me = await getOrCreateUser();

  if (me.role !== 'ADMIN') {
    redirect('/');
  }

  const users = await prisma.user.findMany({
    orderBy: [{ role: 'asc' }, { createdAt: 'desc' }],
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
    },
  });

  return (
    <div>
      <div>
        <div className="my-4 mx-6 border rounded-lg bg-card p-6 flex justify-between gap-4 ">
          <h1 className="text-2xl font-semibold text-foreground">
            Panel de administración
          </h1>
          <ShieldUser width={40} height={40} />
        </div>
        <DataTable columns={columns} data={users} />
      </div>
    </div>
  );
}
