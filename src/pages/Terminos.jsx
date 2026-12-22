import { Link } from 'react-router-dom'

const logoCft = `${import.meta.env.BASE_URL}logo_cft.svg`

function Terminos() {
  return (
    <div className="relative min-h-svh overflow-hidden bg-neutral-100 px-4 py-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 select-none"
      >
        <span className="absolute top-[12%] left-[6%] text-4xl opacity-30">📚</span>
        <span className="absolute top-[20%] right-[8%] text-3xl opacity-30">✏️</span>
        <span className="absolute bottom-[18%] left-[10%] text-3xl opacity-30">🎓</span>
        <span className="absolute right-[12%] bottom-[14%] text-4xl opacity-30">💡</span>
      </div>

      <main className="relative mx-auto max-w-3xl">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold text-cft-carbon shadow-sm transition-colors hover:bg-neutral-50"
        >
          <span aria-hidden="true">←</span>
          Volver al registro
        </Link>

        <article className="mt-5 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xl shadow-neutral-900/5 sm:p-10">
          <img src={logoCft} alt="Logo CFT" className="h-14 w-auto" />
          <h1 className="mt-5 text-3xl font-bold tracking-tight text-cft-carbon">
            Términos y condiciones
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            MiCompañero · Red social educativa de tu CFT
          </p>

          <div className="mt-8 space-y-7 text-sm leading-7 text-neutral-700">
            <section>
              <h2 className="text-lg font-bold text-cft-carbon">1. Uso de la plataforma</h2>
              <p>
                MiCompañero permite a estudiantes y miembros de la comunidad educativa
                compartir publicaciones, apuntes, preguntas y experiencias relacionadas
                con sus actividades académicas. Al crear una cuenta, te comprometes a usar
                la plataforma únicamente para fines educativos y personales dentro del
                entorno autorizado.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-cft-carbon">2. Registro y cuenta</h2>
              <p>
                Los datos proporcionados al registrarte deben ser verídicos, completos y
                vigentes. Eres responsable de mantener la confidencialidad de tu contraseña
                y de todas las acciones realizadas desde tu cuenta. Debes informar de inmediato
                cualquier uso no autorizado.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-cft-carbon">3. Contenido publicado</h2>
              <p>
                Conservas los derechos sobre el contenido que publiques, pero autorizas a
                MiCompañero a mostrarlo dentro de la plataforma para los fines de la red
                social. No debes publicar material ajeno protegido por derechos de autor,
                información privada de terceros ni contenido sin autorización.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-cft-carbon">4. Conducta esperada</h2>
              <p>
                Está prohibido acosar, discriminar, amenazar o perjudicar a otros usuarios;
                difundir publicidad no solicitada; suplantar identidades; cargar archivos
                maliciosos; vulnerar la seguridad del servicio o utilizar la plataforma para
                fines fraudulentos o ilegales.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-cft-carbon">5. Privacidad y datos personales</h2>
              <p>
                Los datos que recopilamos son: nombre completo, RUT, correo y contraseña (almacenada cifrada).
                Los usamos únicamente para crear y gestionar tu cuenta y verificar que perteneces a la comunidad. 
                Tu RUT y correo nunca son visibles para otros usuarios; solo tu nombre de usuario y tus publicaciones son públicos.
                No vendemos tus datos. Puedes solicitar acceso, corrección o eliminación de tus
                datos escribiendo a [correo].
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-cft-carbon">6. Moderación</h2>
              <p>
                Los administradores pueden revisar, ocultar o eliminar publicaciones que
                incumplan estas condiciones, vulneren la convivencia o representen un riesgo
                para la comunidad. También pueden suspender o cerrar cuentas cuando corresponda.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-cft-carbon">7. Disponibilidad del servicio</h2>
              <p>
                Mi Mural puede estar temporalmente no disponible por mantenimiento,
                actualizaciones o problemas técnicos ajenos a nosotros. No garantizamos
                almacenamiento permanente ni continuidad ininterrumpida del servicio.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-cft-carbon">8. Cambios a los términos</h2>
              <p>
                Estas condiciones pueden actualizarse para reflejar cambios en la plataforma,
                las reglas de uso o los requisitos legales. 
                Si hacemos cambios importantes, te avisaremos dentro de la plataforma antes 
                de que entren en vigor y deberás aceptarlos para seguir usando el servicio.
                Última actualización: [fecha] · Versión 1.0.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-cft-carbon">9. Contacto</h2>
              <p>
                Si tienes dudas sobre estos términos, quieres solicitar la eliminación de tus
                datos o reportar un incumplimiento, comunícate con la administración del CFT
                mediante los canales oficiales de tu institución.
              </p>
            </section>
          </div>

          <Link
            to="/"
            className="mt-8 inline-flex w-full justify-center rounded-xl bg-cft-naranja py-3 text-sm font-semibold text-white shadow-md shadow-cft-naranja/25 transition-colors hover:bg-cft-coral"
          >
            Entendido, volver al registro
          </Link>
        </article>
      </main>
    </div>
  )
}

export default Terminos
