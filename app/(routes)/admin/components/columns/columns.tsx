'use client';

import { useTransition, type FormEvent } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { updateUserAdmin } from '@/actions/adminUsers';

import { ArrowUpDown } from 'lucide-react';

export type User = {
  id: string;
  name: string;
  email: string;
  role: 'ESTUDIANTE' | 'PROFESOR' | 'ADMIN';
  isActive: boolean;
};

function UserRowForm({ user }: { user: User }) {
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      try {
        await updateUserAdmin(formData);
        toast.success('Usuario actualizado correctamente');
      } catch {
        toast.error('No se pudo actualizar el usuario');
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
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
      <Button type="submit" size="sm" disabled={isPending}>
        {isPending ? 'Guardando...' : 'Guardar'}
      </Button>
    </form>
  );
}

export const columns: ColumnDef<User>[] = [
  {
    accessorKey: 'name',
    header: 'Nombre',
    cell: ({ row }) => {
      const user = row.original;
      return <UserRowForm user={user} />;
    },
  },
  {
    accessorKey: 'email',
    header: 'Email',
  },
  {
    accessorKey: 'role',
    header: 'Rol',
  },
  {
    accessorKey: 'isActive',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Estado
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const isActive = row.original.isActive;
      return (
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            isActive
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-rose-100 text-rose-700'
          }`}
        >
          {isActive ? 'Activo' : 'Inactivo'}
        </span>
      );
    },
  },
];
