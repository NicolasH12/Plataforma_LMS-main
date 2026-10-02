interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({
  status,
}: StatusBadgeProps) {
  switch (status) {
    case "PENDIENTE":
      return (
        <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-sm">
          Pendiente
        </span>
      );

    case "ENVIADO":
      return (
        <span className="px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 text-sm">
          Enviado
        </span>
      );

    case "CALIFICADO":
      return (
        <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm">
          Calificado
        </span>
      );

    case "RECHAZADO":
      return (
        <span className="px-3 py-1 rounded-full bg-red-100 text-red-700 text-sm">
          Rechazado
        </span>
      );

    default:
      return (
        <span className="px-3 py-1 rounded-full bg-gray-100">
          {status}
        </span>
      );
  }
}