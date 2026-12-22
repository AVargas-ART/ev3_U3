import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { API_URL } from '../services/api'
import {
  iniciarSesion,
  registrarUsuario,
  reenviarCodigoVerificacion,
  solicitarRestablecimiento,
  restablecerPassword,
  verificarCorreo,
} from '../services/usuario'

const logoCft = `${import.meta.env.BASE_URL}logo_cft.svg`

const inputClass =
  'w-full rounded-xl border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 text-sm text-cft-carbon outline-none transition-colors placeholder:text-neutral-400 focus:border-cft-naranja focus:bg-white focus:ring-2 focus:ring-cft-naranja/20'

const labelClass = 'mb-1.5 block text-sm font-medium text-neutral-700'

const MENSAJE_DESPERTANDO =
  'El servidor está despertando, puede tardar hasta 1 minuto…'

// Pantalla de acceso: solo se puede entrar a la app iniciando sesión o registrándose
function Acceso({ alEntrar, vistaInicial = 'login' }) {
  const { token } = useParams()
  const [vista, setVista] = useState(vistaInicial)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [codigoVerificacion, setCodigoVerificacion] = useState('')

  const [name, setName] = useState('')
  const [lastName, setLastName] = useState('')
  const [rut, setRut] = useState('')
  const [aceptaTerminos, setAceptaTerminos] = useState(false)
  const [passwordNueva, setPasswordNueva] = useState('')
  const [passwordConfirmacion, setPasswordConfirmacion] = useState('')

  const [feedback, setFeedback] = useState('')
  const [enviando, setEnviando] = useState(false)

  // el backend en Render (free) duerme tras ~15 min: al montar la pantalla
  // disparamos un ping sin esperarlo para que despierte mientras el
  // usuario escribe sus credenciales
  useEffect(() => {
    fetch(`${API_URL}/health`).catch(() => {})
  }, [])

  function cambiarVista(nuevaVista) {
    setFeedback('')
    setVista(nuevaVista)
  }

  async function enviarLogin(e) {
    e.preventDefault()
    setFeedback('')
    setEnviando(true)

    // si la request tarda más de ~15s el servidor sigue dormido:
    // avisamos para que el usuario no abandone la pantalla
    const avisoLento = setTimeout(() => setFeedback(MENSAJE_DESPERTANDO), 15000)

    try {
      const datos = await iniciarSesion({ email, password })
      alEntrar(datos)
    } catch (error) {
      if (error.datos?.code === 'EMAIL_NOT_VERIFIED') {
        setVista('verificar')
      }
      setFeedback(error.message)
    } finally {
      clearTimeout(avisoLento)
      setEnviando(false)
    }
  }

  async function enviarRegistro(e) {
    e.preventDefault()
    setFeedback('')
    setEnviando(true)

    const avisoLento = setTimeout(() => setFeedback(MENSAJE_DESPERTANDO), 15000)

    try {
      const datos = await registrarUsuario({
        name,
        lastName,
        rut,
        email,
        password,
      })
      setCodigoVerificacion('')
      setVista('verificar')
      setFeedback(datos.message)
    } catch (error) {
      setFeedback(error.message)
    } finally {
      clearTimeout(avisoLento)
      setEnviando(false)
    }
  }

  async function enviarVerificacion(e) {
    e.preventDefault()
    setFeedback('')
    setEnviando(true)
    try {
      const datos = await verificarCorreo(email, codigoVerificacion)
      alEntrar(datos)
    } catch (error) {
      setFeedback(error.message)
    } finally {
      setEnviando(false)
    }
  }

  async function reenviarCodigo() {
    setFeedback('')
    setEnviando(true)
    try {
      const datos = await reenviarCodigoVerificacion(email)
      setFeedback(datos.message)
    } catch (error) {
      setFeedback(error.message)
    } finally {
      setEnviando(false)
    }
  }

  async function enviarRecuperacion(e) {
    e.preventDefault()
    setFeedback('')
    setEnviando(true)
    try {
      await solicitarRestablecimiento(email)
      setFeedback('Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.')
    } catch (error) {
      setFeedback(error.message)
    } finally {
      setEnviando(false)
    }
  }

  async function enviarRestablecimiento(e) {
    e.preventDefault()
    setFeedback('')
    if (passwordNueva !== passwordConfirmacion) {
      setFeedback('Las contraseñas no coinciden.')
      return
    }
    if (passwordNueva.length < 6) {
      setFeedback('La contraseña debe tener al menos 6 caracteres.')
      return
    }
    setEnviando(true)
    try {
      await restablecerPassword(token, passwordNueva)
      setPasswordNueva('')
      setPasswordConfirmacion('')
      setVista('login')
      setFeedback('Contraseña actualizada. Ya puedes iniciar sesión.')
    } catch (error) {
      setFeedback(error.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="relative flex min-h-svh items-center justify-center overflow-hidden bg-neutral-100 px-4 py-10">
      {/* íconos educativos flotando en el fondo (decorativo) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 select-none"
      >
        <span className="animate-flotar absolute top-[12%] left-[6%] text-4xl opacity-50" style={{ animationDuration: '7s' }}>
          📚
        </span>
        <span className="animate-flotar absolute top-[20%] right-[8%] text-3xl opacity-40" style={{ animationDuration: '5s', animationDelay: '1s' }}>
          ✏️
        </span>
        <span className="animate-flotar absolute bottom-[18%] left-[10%] text-3xl opacity-40" style={{ animationDuration: '8s', animationDelay: '0.5s' }}>
          🎓
        </span>
        <span className="animate-flotar absolute right-[12%] bottom-[14%] text-4xl opacity-50" style={{ animationDuration: '6s', animationDelay: '1.5s' }}>
          🖍️
        </span>
        <span className="animate-flotar absolute top-[55%] left-[3%] hidden text-3xl opacity-30 lg:block" style={{ animationDuration: '9s', animationDelay: '2s' }}>
          📐
        </span>
        <span className="animate-flotar absolute top-[70%] right-[4%] hidden text-3xl opacity-30 lg:block" style={{ animationDuration: '7s', animationDelay: '0.8s' }}>
          💡
        </span>
      </div>

      <div className="relative grid w-full max-w-4xl items-center gap-10 lg:grid-cols-2">
        <header className="text-center lg:text-left">
          <img
            src={logoCft}
            alt="Logo CFT"
            className="mx-auto h-16 w-auto lg:mx-0"
          />
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-cft-carbon sm:text-5xl">
            MiCompañero
          </h1>
          <p className="mt-4 max-w-md text-lg text-neutral-600 max-lg:mx-auto">
            La red social educativa de tu CFT: pregunta, comparte apuntes y
            aprende junto a tu clase.
          </p>
          <div
            aria-hidden="true"
            className="mt-8 flex items-center justify-center gap-5 text-3xl lg:justify-start"
          >
            {['📖', '✏️', '🎓', '📝', '🧑‍🏫'].map((emoji, i) => (
              <span
                key={emoji}
                className="animate-flotar"
                style={{
                  animationDuration: `${5 + i}s`,
                  animationDelay: `${i * 0.6}s`,
                }}
              >
                {emoji}
              </span>
            ))}
          </div>
        </header>

        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xl shadow-neutral-900/5 sm:p-8">
          {vista === 'login' ? (
            <>
              <form onSubmit={enviarLogin} className="space-y-4">
                <div>
                  <label htmlFor="login-email" className={labelClass}>
                    Correo electrónico
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    placeholder="estudiante@cft.cl"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="login-password" className={labelClass}>
                    Contraseña
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Tu contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>

                {feedback && (
                  <p
                    role="alert"
                    className="rounded-xl border border-cft-coral/50 bg-cft-durazno/20 px-4 py-3 text-center text-sm text-cft-carbon"
                  >
                    {feedback}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={enviando}
                  className="w-full rounded-xl bg-cft-naranja py-3 text-sm font-semibold text-white shadow-md shadow-cft-naranja/25 transition-colors hover:bg-cft-coral disabled:cursor-wait disabled:opacity-60"
                >
                  {enviando ? 'Ingresando…' : 'Iniciar sesión'}
                </button>
              </form>

              <button
                type="button"
                onClick={() => cambiarVista('recuperar')}
                className="mt-3 w-full text-center text-sm font-semibold text-cft-naranja hover:text-cft-coral"
              >
                ¿Olvidaste tu contraseña?
              </button>

              <div className="my-5 border-t border-neutral-200" />

              <button
                type="button"
                onClick={() => cambiarVista('registro')}
                className="w-full rounded-xl bg-cft-carbon py-3 text-sm font-semibold text-white transition-opacity hover:opacity-85"
              >
                Crear cuenta nueva
              </button>
            </>
          ) : vista === 'registro' ? (
            <>
              <h2 className="text-xl font-bold tracking-tight text-cft-carbon">
                Crear cuenta
              </h2>
              <p className="mt-1 text-sm text-neutral-500">
                Regístrate con tus datos de estudiante.
              </p>

              <form onSubmit={enviarRegistro} className="mt-5 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="registro-nombre" className={labelClass}>
                      Nombre
                    </label>
                    <input
                      id="registro-nombre"
                      type="text"
                      autoComplete="given-name"
                      placeholder="Ana"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={inputClass}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="registro-apellido" className={labelClass}>
                      Apellido
                    </label>
                    <input
                      id="registro-apellido"
                      type="text"
                      autoComplete="family-name"
                      placeholder="Pérez"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className={inputClass}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="registro-rut" className={labelClass}>
                    RUT
                  </label>
                  <input
                    id="registro-rut"
                    type="text"
                    autoComplete="off"
                    placeholder="12.345.678-9"
                    value={rut}
                    onChange={(e) => setRut(e.target.value)}
                    className={inputClass}
                    required
                  />
                  <p className="mt-1 text-xs text-neutral-400">
                    Escríbelo con puntos y guion: 12.345.678-9
                  </p>
                </div>

                <div>
                  <label htmlFor="registro-email" className={labelClass}>
                    Correo electrónico
                  </label>
                  <input
                    id="registro-email"
                    type="email"
                    autoComplete="email"
                    placeholder="ana@correo.cl"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="registro-password" className={labelClass}>
                    Contraseña
                  </label>
                  <input
                    id="registro-password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Mínimo 6 caracteres"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>

                <label className="flex items-start gap-3 text-sm leading-5 text-neutral-600">
                  <input
                    type="checkbox"
                    checked={aceptaTerminos}
                    onChange={(e) => setAceptaTerminos(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-cft-naranja"
                    required
                  />
                  <span>
                    Al registrarte estás aceptando los{' '}
                    <Link
                      to="/terminos"
                      className="font-semibold text-cft-naranja underline decoration-cft-naranja/40 underline-offset-2 hover:text-cft-coral"
                    >
                      términos y condiciones
                    </Link>{' '}
                    de la página.
                  </span>
                </label>

                {feedback && (
                  <p
                    role="alert"
                    className="rounded-xl border border-cft-coral/50 bg-cft-durazno/20 px-4 py-3 text-center text-sm text-cft-carbon"
                  >
                    {feedback}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={enviando || !aceptaTerminos}
                  className="w-full rounded-xl bg-cft-naranja py-3 text-sm font-semibold text-white shadow-md shadow-cft-naranja/25 transition-colors hover:bg-cft-coral disabled:cursor-wait disabled:opacity-60"
                >
                  {enviando ? 'Creando cuenta…' : 'Registrarme'}
                </button>
              </form>

              <div className="my-5 border-t border-neutral-200" />

              <button
                type="button"
                onClick={() => cambiarVista('login')}
                className="w-full rounded-xl border border-neutral-300 py-3 text-sm font-semibold text-cft-carbon transition-colors hover:bg-neutral-50"
              >
                Ya tengo cuenta — iniciar sesión
              </button>
            </>
          ) : vista === 'verificar' ? (
            <>
              <h2 className="text-xl font-bold tracking-tight text-cft-carbon">
                Verifica tu correo
              </h2>
              <p className="mt-1 text-sm text-neutral-500">
                Ingresa el código de 6 dígitos que enviamos a {email}. Vence en 10 minutos.
              </p>
              <form onSubmit={enviarVerificacion} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="codigo-verificacion" className={labelClass}>
                    Código de verificación
                  </label>
                  <input
                    id="codigo-verificacion"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    placeholder="123456"
                    value={codigoVerificacion}
                    onChange={(e) => setCodigoVerificacion(e.target.value.replace(/\D/g, ''))}
                    className={inputClass}
                    required
                  />
                </div>
                {feedback && (
                  <p role="alert" className="rounded-xl border border-cft-coral/50 bg-cft-durazno/20 px-4 py-3 text-center text-sm text-cft-carbon">
                    {feedback}
                  </p>
                )}
                <button type="submit" disabled={enviando || codigoVerificacion.length !== 6} className="w-full rounded-xl bg-cft-naranja py-3 text-sm font-semibold text-white shadow-md shadow-cft-naranja/25 transition-colors hover:bg-cft-coral disabled:cursor-wait disabled:opacity-60">
                  {enviando ? 'Verificando…' : 'Verificar correo'}
                </button>
              </form>
              <button type="button" onClick={reenviarCodigo} disabled={enviando} className="mt-3 w-full text-center text-sm font-semibold text-cft-naranja hover:text-cft-coral disabled:opacity-60">
                Reenviar código
              </button>
              <button type="button" onClick={() => cambiarVista('login')} className="mt-4 w-full rounded-xl border border-neutral-300 py-3 text-sm font-semibold text-cft-carbon transition-colors hover:bg-neutral-50">
                Volver a iniciar sesión
              </button>
            </>
          ) : vista === 'recuperar' ? (
            <>
              <h2 className="text-xl font-bold tracking-tight text-cft-carbon">
                Recuperar contraseña
              </h2>
              <p className="mt-1 text-sm text-neutral-500">
                Ingresa tu correo y te enviaremos un enlace temporal si existe una cuenta.
              </p>
              <form onSubmit={enviarRecuperacion} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="recuperar-email" className={labelClass}>
                    Correo electrónico
                  </label>
                  <input
                    id="recuperar-email"
                    type="email"
                    autoComplete="email"
                    placeholder="estudiante@cft.cl"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>
                {feedback && (
                  <p role="alert" className="rounded-xl border border-cft-coral/50 bg-cft-durazno/20 px-4 py-3 text-center text-sm text-cft-carbon">
                    {feedback}
                  </p>
                )}
                <button type="submit" disabled={enviando} className="w-full rounded-xl bg-cft-naranja py-3 text-sm font-semibold text-white shadow-md shadow-cft-naranja/25 transition-colors hover:bg-cft-coral disabled:cursor-wait disabled:opacity-60">
                  {enviando ? 'Enviando…' : 'Enviar enlace'}
                </button>
              </form>
              <button type="button" onClick={() => cambiarVista('login')} className="mt-4 w-full rounded-xl border border-neutral-300 py-3 text-sm font-semibold text-cft-carbon transition-colors hover:bg-neutral-50">
                Volver a iniciar sesión
              </button>
            </>
          ) : (
            <>
              <h2 className="text-xl font-bold tracking-tight text-cft-carbon">
                Crear nueva contraseña
              </h2>
              <p className="mt-1 text-sm text-neutral-500">
                El enlace es válido por un tiempo limitado.
              </p>
              <form onSubmit={enviarRestablecimiento} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="password-nueva" className={labelClass}>Nueva contraseña</label>
                  <input
                    id="password-nueva"
                    type="password"
                    autoComplete="new-password"
                    minLength={6}
                    value={passwordNueva}
                    onChange={(e) => setPasswordNueva(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="password-confirmacion" className={labelClass}>Confirmar contraseña</label>
                  <input
                    id="password-confirmacion"
                    type="password"
                    autoComplete="new-password"
                    minLength={6}
                    value={passwordConfirmacion}
                    onChange={(e) => setPasswordConfirmacion(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>
                {feedback && (
                  <p role="alert" className="rounded-xl border border-cft-coral/50 bg-cft-durazno/20 px-4 py-3 text-center text-sm text-cft-carbon">
                    {feedback}
                  </p>
                )}
                <button type="submit" disabled={enviando || !token} className="w-full rounded-xl bg-cft-naranja py-3 text-sm font-semibold text-white shadow-md shadow-cft-naranja/25 transition-colors hover:bg-cft-coral disabled:cursor-wait disabled:opacity-60">
                  {enviando ? 'Guardando…' : 'Guardar contraseña'}
                </button>
              </form>
              <button type="button" onClick={() => cambiarVista('login')} className="mt-4 w-full rounded-xl border border-neutral-300 py-3 text-sm font-semibold text-cft-carbon transition-colors hover:bg-neutral-50">
                Volver a iniciar sesión
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default Acceso
