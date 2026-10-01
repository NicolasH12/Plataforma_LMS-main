import Link from 'next/link';

export function Footer() {
  return (
    <footer className="py-4 px-6 border-t border-t-gray-200 bg-white w-full">
      <div className="flex justify-between items-center text-sm text-gray-700">
        <p>© 2026 Academia. Todos los derechos reservados.</p>
        <div className="flex gap-2 items-center">
          <Link href="/privacy-policy" className="hover:underline">
            Política de Privacidad
          </Link>
          <Link href="/terms" className="hover:underline">
            Términos y condiciones
          </Link>
        </div>
      </div>
    </footer>
  );
}
