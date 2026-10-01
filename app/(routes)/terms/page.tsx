const sections = [
  { id: 'alcance', label: 'Alcance' },
  { id: 'cuentas', label: 'Cuentas y acceso' },
  { id: 'uso', label: 'Uso de la plataforma' },
  { id: 'contenido', label: 'Contenido y propiedad intelectual' },
  { id: 'cursos', label: 'Cursos y actividades' },
  { id: 'servicios', label: 'Servicios de terceros' },
  { id: 'disponibilidad', label: 'Disponibilidad' },
  { id: 'cambios', label: 'Cambios y contacto' },
];

export default function TermsPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-12 sm:px-8 lg:px-12 lg:py-16">
      <header className="max-w-3xl border-b border-gray-200 pb-10">
        <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-emerald-700">
          Academia · Información legal
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-gray-950 sm:text-5xl">
          Términos y condiciones
        </h1>
        <p className="mt-5 text-lg leading-8 text-gray-600">
          Estas condiciones describen las reglas generales para acceder y usar
          Academia, una plataforma de aprendizaje en línea.
        </p>
        <p className="mt-4 text-sm text-gray-500">
          Última actualización: 1 de octubre de 2026
        </p>
      </header>

      <div className="grid gap-12 py-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
        <nav
          aria-label="Secciones de los términos y condiciones"
          className="lg:sticky lg:top-8 lg:self-start"
        >
          <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
            En esta página
          </p>
          <ul className="space-y-3 border-l border-gray-200 pl-4 text-sm">
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  className="text-gray-600 transition-colors hover:text-emerald-800"
                  href={`#${section.id}`}
                >
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <article className="max-w-3xl space-y-10 text-base leading-7 text-gray-700">
          <section aria-labelledby="alcance">
            <h2 id="alcance" className="text-xl font-semibold text-gray-950">
              Alcance
            </h2>
            <p className="mt-3">
              Estos términos se aplican al acceso y uso de Academia. Al utilizar
              la plataforma, aceptas cumplirlos y las normas académicas que te
              comunique la institución o el docente responsable de tus cursos.
              Si no estás de acuerdo, deja de utilizar el servicio y consulta al
              administrador de tu institución.
            </p>
          </section>

          <section aria-labelledby="cuentas">
            <h2 id="cuentas" className="text-xl font-semibold text-gray-950">
              Cuentas y acceso
            </h2>
            <p className="mt-3">
              Para utilizar las funciones que requieren una cuenta, debes
              proporcionar información correcta y mantenerla actualizada. Eres
              responsable de proteger tus credenciales y de la actividad
              realizada desde tu cuenta. Si sospechas que alguien accedió sin
              autorización, comunícalo cuanto antes al administrador de Academia
              o a tu institución.
            </p>
            <p className="mt-3">
              Las cuentas, roles y permisos determinan las funciones
              disponibles. No intentes acceder a cursos, información o
              herramientas para los que no tengas autorización.
            </p>
          </section>

          <section aria-labelledby="uso">
            <h2 id="uso" className="text-xl font-semibold text-gray-950">
              Uso de la plataforma
            </h2>
            <p className="mt-3">
              Utiliza Academia con fines educativos y de acuerdo con las normas
              de tu curso. No debes:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>
                interferir con el funcionamiento, la seguridad o la
                disponibilidad del servicio;
              </li>
              <li>
                eludir controles de acceso ni utilizar la cuenta de otra
                persona;
              </li>
              <li>
                publicar contenido ilegal, engañoso, abusivo o que infrinja
                derechos de terceros;
              </li>
              <li>
                usar la plataforma para distribuir código malicioso o enviar
                comunicaciones no solicitadas.
              </li>
            </ul>
          </section>

          <section aria-labelledby="contenido">
            <h2 id="contenido" className="text-xl font-semibold text-gray-950">
              Contenido y propiedad intelectual
            </h2>
            <p className="mt-3">
              Los cursos, materiales, marcas y elementos de la plataforma
              pertenecen a sus respectivos titulares y están protegidos por las
              normas aplicables. Puedes utilizarlos únicamente para las
              actividades educativas autorizadas; no los copies, publiques ni
              distribuyas fuera de ese contexto sin permiso.
            </p>
            <p className="mt-3">
              Conservas los derechos que tengas sobre el contenido que aportas.
              Al enviarlo o publicarlo en un curso, permites que Academia y las
              personas autorizadas del curso lo almacenen y muestren en la
              medida necesaria para prestar las funciones educativas. Asegúrate
              de tener permiso para compartir el material que no sea tuyo.
            </p>
          </section>

          <section aria-labelledby="cursos">
            <h2 id="cursos" className="text-xl font-semibold text-gray-950">
              Cursos y actividades
            </h2>
            <p className="mt-3">
              La disponibilidad de cursos, fechas de entrega, criterios de
              evaluación y reglas de participación puede variar según cada
              institución y docente. Consulta las indicaciones de tu curso para
              conocer esos requisitos. Academia proporciona herramientas de
              apoyo y no sustituye las decisiones académicas de la institución.
            </p>
          </section>

          <section aria-labelledby="servicios">
            <h2 id="servicios" className="text-xl font-semibold text-gray-950">
              Servicios de terceros
            </h2>
            <p className="mt-3">
              Algunas funciones dependen de servicios externos, por ejemplo,
              autenticación o almacenamiento de archivos. El uso de esos
              servicios también puede estar sujeto a sus propias condiciones.
            </p>
          </section>

          <section aria-labelledby="disponibilidad">
            <h2
              id="disponibilidad"
              className="text-xl font-semibold text-gray-950"
            >
              Disponibilidad
            </h2>
            <p className="mt-3">
              Procuramos mantener Academia disponible y funcionando
              correctamente, pero pueden ocurrir interrupciones por
              mantenimiento, actualizaciones o causas ajenas a la plataforma. No
              guardes en el servicio la única copia de archivos importantes.
            </p>
          </section>

          <section aria-labelledby="cambios">
            <h2 id="cambios" className="text-xl font-semibold text-gray-950">
              Cambios y contacto
            </h2>
            <p className="mt-3">
              Podemos actualizar estos términos para reflejar cambios en el
              servicio o en sus requisitos. Publicaremos la versión vigente en
              esta página e indicaremos la fecha de actualización. Para
              preguntas sobre estas condiciones, contacta al administrador de
              Academia o a tu institución mediante sus canales de soporte.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
