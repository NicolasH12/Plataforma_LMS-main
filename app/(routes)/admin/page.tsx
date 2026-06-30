import { currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getOrCreateUser } from '@/lib/user';
import { Button } from '@/components/ui/button';
import { updateUserAdmin } from '@/actions/adminUsers';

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
      createdAt: true,
    },
  });

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 p-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">
          Panel de administración
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Gestiona los usuarios, su rol y su estado de activación desde esta
          tabla.
        </p>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                  Nombre
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                  Email
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                  Rol
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                  Estado
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-sm text-slate-800">
                    <form
                      action={updateUserAdmin}
                      className="flex flex-col gap-3"
                    >
                      <input type="hidden" name="userId" value={user.id} />
                      <input
                        type="text"
                        name="name"
                        defaultValue={user.name}
                        className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
                        placeholder="Nombre"
                      />
                      <div className="flex flex-col gap-3 md:flex-row md:items-center">
                        <select
                          name="role"
                          defaultValue={user.role}
                          className="w-full min-w-35 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
                        >
                          <option value="ESTUDIANTE">Estudiante</option>
                          <option value="PROFESOR">Profesor</option>
                          <option value="ADMIN">Administrador</option>
                        </select>
                        <label className="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2">
                          <input
                            type="checkbox"
                            name="isActive"
                            defaultChecked={user.isActive}
                            className="h-4 w-4 rounded border-slate-300"
                          />
                          <span>{user.isActive ? 'Activo' : 'Inactivo'}</span>
                        </label>
                      </div>
                      <Button type="submit" size="sm">
                        Guardar
                      </Button>
                    </form>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">
                    {user.email}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        user.isActive
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {user.isActive ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
