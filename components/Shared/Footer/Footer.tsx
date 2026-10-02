import Link from "next/link";

export  function Footer() {
  return (
    <footer className="py-4 px-6 border-t border-border bg-background w-full">
        <div className="flex justify-between items-center text-sm text-muted-foreground">
            <p>© 2026 Academia. Todos los derechos reservados.</p>
            <div className="flex gap-2 items-center">
                <Link href="/privacy-policy" className="hover:underline">Política de Privacidad</Link>
                <Link href="/terms" className="hover:underline">Política de Privacidad</Link>
            </div>
        </div>

    </footer>
  )
}
