const sections = [
  { id: 'responsable', label: 'Responsable' },
  { id: 'datos', label: 'Datos que recopilamos' },
  { id: 'uso', label: 'Cómo usamos los datos' },
  { id: 'analitica', label: 'Actividad y analítica' },
  { id: 'servicios', label: 'Servicios de terceros' },
  { id: 'conservacion', label: 'Conservación y seguridad' },
  { id: 'derechos', label: 'Tus opciones y derechos' },
  { id: 'cambios', label: 'Cambios en esta política' },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-12 sm:px-8 lg:px-12 lg:py-16">
      <header className="max-w-3xl border-b border-gray-200 pb-10">
        <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-emerald-700">
          Academia · Información legal
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-gray-950 sm:text-5xl">
          Política de privacidad
        </h1>
        <p className="mt-5 text-lg leading-8 text-gray-600">
          Esta política explica qué información se trata cuando utilizas
          Academia, la plataforma de aprendizaje, y qué opciones tienes sobre
          ella.
        </p>
        <p className="mt-4 text-sm text-gray-500">
          Última actualización: 1 de octubre de 2026
        </p>
      </header>

      <div className="grid gap-12 py-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
        <nav
          aria-label="Secciones de la política"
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
          <section aria-labelledby="responsable">
            <h2
              id="responsable"
              className="text-xl font-semibold text-gray-950"
            >
              Responsable
            </h2>
            <p className="mt-3">
              Academia ofrece herramientas para acceder a cursos y actividades
              educativas. Si accedes a la plataforma a través de una
              institución, esa institución puede determinar cómo se utilizan tus
              datos dentro de sus cursos. Para consultas sobre privacidad,
              utiliza los canales de contacto o soporte que te haya
              proporcionado tu institución o el administrador de Academia.
            </p>
          </section>

          <section aria-labelledby="datos">
            <h2 id="datos" className="text-xl font-semibold text-gray-950">
              Datos que recopilamos
            </h2>
            <p className="mt-3">
              Según las funciones que utilices, la plataforma puede tratar las
              siguientes categorías de información:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>
                <strong className="font-semibold text-gray-900">Cuenta:</strong>{' '}
                identificador, nombre, correo electrónico, foto de perfil y rol
                asociado a la cuenta.
              </li>
              <li>
                <strong className="font-semibold text-gray-900">
                  Aprendizaje:
                </strong>{' '}
                cursos en los que participas, progreso, actividades completadas,
                calificaciones y entregas.
              </li>
              <li>
                <strong className="font-semibold text-gray-900">
                  Contenido que aportas:
                </strong>{' '}
                archivos enviados como parte de una entrega y publicaciones o
                respuestas en espacios de participación del curso.
              </li>
              <li>
                <strong className="font-semibold text-gray-900">
                  Uso de la plataforma:
                </strong>{' '}
                registros de acceso a cursos y actividades, duración de sesiones
                e interacciones necesarias para mostrar el progreso y generar
                estadísticas de uso.
              </li>
            </ul>
          </section>

          <section aria-labelledby="uso">
            <h2 id="uso" className="text-xl font-semibold text-gray-950">
              Cómo usamos los datos
            </h2>
            <p className="mt-3">Utilizamos esta información para:</p>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>
                crear y administrar tu cuenta y permitir el acceso seguro;
              </li>
              <li>
                ofrecer cursos, actividades, entregas y funciones de
                colaboración;
              </li>
              <li>
                registrar el progreso y facilitar la evaluación académica;
              </li>
              <li>
                mostrar a docentes o administradores información pertinente
                sobre la actividad en sus cursos;
              </li>
              <li>
                mantener, proteger y mejorar el funcionamiento de la plataforma.
              </li>
            </ul>
          </section>

          <section aria-labelledby="analitica">
            <h2 id="analitica" className="text-xl font-semibold text-gray-950">
              Actividad y analítica
            </h2>
            <p className="mt-3">
              Academia registra eventos como el acceso a un curso o actividad,
              el tiempo de permanencia, la finalización de actividades, las
              entregas y las publicaciones en foros. Estos registros permiten
              calcular indicadores de participación y progreso. Los docentes y
              administradores autorizados pueden consultar datos relacionados
              con los cursos que gestionan.
            </p>
          </section>

          <section aria-labelledby="servicios">
            <h2 id="servicios" className="text-xl font-semibold text-gray-950">
              Servicios de terceros
            </h2>
            <p className="mt-3">
              La plataforma utiliza proveedores externos para funciones como la
              autenticación de cuentas y la gestión de archivos. Estos
              proveedores tratan información necesaria para prestar sus
              servicios conforme a sus propias políticas y a las instrucciones
              aplicables. No introduzcas en la plataforma información personal
              que no sea necesaria para tu actividad académica.
            </p>
          </section>

          <section aria-labelledby="conservacion">
            <h2
              id="conservacion"
              className="text-xl font-semibold text-gray-950"
            >
              Conservación y seguridad
            </h2>
            <p className="mt-3">
              Conservamos la información mientras sea necesaria para operar la
              cuenta, prestar las funciones educativas o atender obligaciones
              aplicables. El acceso a los datos está limitado según las
              funciones de cada usuario y se aplican medidas técnicas y
              organizativas para protegerlos. Ningún sistema puede garantizar
              seguridad absoluta.
            </p>
          </section>

          <section aria-labelledby="derechos">
            <h2 id="derechos" className="text-xl font-semibold text-gray-950">
              Tus opciones y derechos
            </h2>
            <p className="mt-3">
              Puedes revisar y, cuando esté disponible, actualizar la
              información de tu cuenta desde el servicio de autenticación. Para
              solicitar acceso, corrección o eliminación de otros datos, o para
              plantear una consulta, contacta al administrador de Academia o a
              tu institución. La atención de solicitudes puede depender de las
              normas aplicables y de las responsabilidades de cada entidad.
            </p>
          </section>

          <section aria-labelledby="cambios">
            <h2 id="cambios" className="text-xl font-semibold text-gray-950">
              Cambios en esta política
            </h2>
            <p className="mt-3">
              Podemos actualizar esta política cuando cambien la plataforma o
              las prácticas de tratamiento de información. Publicaremos la
              versión vigente en esta página e indicaremos la fecha de su última
              actualización.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
