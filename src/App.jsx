import { useEffect, useState } from 'react'
import { HashRouter, NavLink, Navigate, Route, Routes } from 'react-router-dom'
import Acceso from './pages/Acceso'
import Terminos from './pages/Terminos'
import MiMural from './pages/MiMural'
import MisCompaneros from './pages/MisCompaneros'
import Mural from './pages/Mural'
import Publicaciones from './pages/Publicaciones'
import Perfil from './pages/Perfil'
import {
  conectarStream,
  desconectarStream,
  suscribirseMensajes,
} from './services/stream'
import { obtenerAmigos } from './services/usuario'
import { obtenerMisPublicaciones } from './services/publicacion'

const logoCft = `${import.meta.env.BASE_URL}logo_cft.svg`

const linkNav = ({ isActive }) =>
  `inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors sm:flex-none ${
    isActive
      ? 'bg-cft-durazno/40 text-cft-naranja'
      : 'text-neutral-600 hover:bg-neutral-100 hover:text-cft-carbon'
  }`

// lee el usuario guardado; si el JSON está corrupto devuelve null
function usuarioGuardado() {
  try {
    return JSON.parse(localStorage.getItem('user'))
  } catch {
    return null
  }
}

function claveNotificaciones(user) {
  return `notifications:${user?.id || user?._id || 'anon'}`
}

function notificacionesGuardadas(user) {
  try {
    const datos = JSON.parse(localStorage.getItem(claveNotificaciones(user)) || '[]')
    return Array.isArray(datos) ? datos : []
  } catch {
    return []
  }
}

function App() {
  const [usuario, setUsuario] = useState(usuarioGuardado)
  const [notificaciones, setNotificaciones] = useState(() => notificacionesGuardadas(usuarioGuardado()))
  const [notificacionesAbiertas, setNotificacionesAbiertas] = useState(false)
  const [menuPerfilAbierto, setMenuPerfilAbierto] = useState(false)
  const [amigosSeguidos, setAmigosSeguidos] = useState(new Set())
  const [misPostIds, setMisPostIds] = useState(new Set())

  // el canal de tiempo real vive mientras haya sesión: se abre al entrar
  // (o al recargar con sesión guardada) y se cierra al salir
  useEffect(() => {
    if (!usuario) return
    conectarStream()
    return () => desconectarStream()
  }, [usuario])

  useEffect(() => {
    if (!usuario) return
    obtenerAmigos()
      .then((amigos) => setAmigosSeguidos(new Set(amigos.map((amigo) => amigo.id))))
      .catch(() => {})
    obtenerMisPublicaciones()
      .then((datos) => setMisPostIds(new Set((datos.posts || []).map((post) => post.id))))
      .catch(() => {})
  }, [usuario])

  useEffect(() => {
    if (!usuario) return
    localStorage.setItem(claveNotificaciones(usuario), JSON.stringify(notificaciones))
  }, [usuario, notificaciones])

  useEffect(() => {
    if (!usuario) return
    const quitarMensajes = suscribirseMensajes((mensaje) => {
      let texto = ''
      if (
        mensaje.type === 'post:new' &&
        amigosSeguidos.has(mensaje.post?.author?.id)
      ) {
        texto = `${mensaje.post.author.name} publicó: ${mensaje.post.title || 'Nueva publicación'}`
      } else if (
        mensaje.type === 'comment:new' &&
        misPostIds.has(mensaje.postId)
      ) {
        texto = 'Alguien comentó una publicación tuya'
      } else if (mensaje.type === 'notification:new' && mensaje.notification) {
        const notificacion = mensaje.notification
        const actor = `${notificacion.actor?.name || ''} ${notificacion.actor?.lastName || ''}`.trim() || 'Alguien'
        if (notificacion.type === 'follow') texto = `${actor} comenzó a seguirte`
        else if (notificacion.type === 'comment:on-post') texto = `${actor} comentó tu publicación`
        else if (notificacion.type === 'reaction:on-post') texto = `${actor} reaccionó a tu publicación`
        else if (notificacion.type === 'reaction:on-comment') texto = `${actor} reaccionó a tu comentario`
      }

      if (texto) {
        setNotificaciones((actuales) =>
          [
            { id: `${mensaje.type}-${mensaje.postId || mensaje.post?.id}-${Date.now()}`, texto, fecha: new Date() },
            ...actuales,
          ].slice(0, 20),
        )
      }
    })

    return quitarMensajes
  }, [usuario, amigosSeguidos, misPostIds])

  function entrar(datos) {
    localStorage.setItem('token', datos.token)
    localStorage.setItem('user', JSON.stringify(datos.user))
    setUsuario(datos.user)
    setNotificaciones(notificacionesGuardadas(datos.user))
  }

  function actualizarUsuario(datosActualizados) {
    const usuarioActualizado = { ...usuario, ...datosActualizados }
    localStorage.setItem('user', JSON.stringify(usuarioActualizado))
    setUsuario(usuarioActualizado)
  }

  function salir() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUsuario(null)
  }

  // sin sesión no se puede ver nada de la app: solo la pantalla de acceso
  if (!usuario || !localStorage.getItem('token')) {
    return (
      <HashRouter>
        <Routes>
          <Route path="/terminos" element={<Terminos />} />
          <Route path="/recuperar" element={<Acceso alEntrar={entrar} vistaInicial="recuperar" />} />
          <Route path="/restablecer/:token" element={<Acceso alEntrar={entrar} vistaInicial="restablecer" />} />
          <Route path="*" element={<Acceso alEntrar={entrar} />} />
        </Routes>
      </HashRouter>
    )
  }

  return (
    <HashRouter>
      <div className="min-h-svh bg-neutral-50 text-cft-carbon">
        <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/80 backdrop-blur-md">
          <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-4 py-2 sm:h-16 sm:flex-nowrap sm:justify-between sm:gap-4 sm:py-0">
            <NavLink to="/" className="flex shrink-0 items-center gap-2.5">
              <img src={logoCft} alt="Logo CFT" className="h-8 w-auto" />
              <span className="text-lg font-bold tracking-tight">MiCompañero</span>
            </NavLink>

            {/* en móvil las rutas bajan a una segunda fila como pestañas;
                en desktop quedan centradas en la misma fila */}
            <div className="order-3 flex w-full items-center justify-center gap-1 pb-1 sm:order-2 sm:w-auto sm:pb-0">
              <NavLink to="/" className={linkNav} end>
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.8}
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
                  />
                </svg>
                Mural CFT
              </NavLink>
              <NavLink to="/mi-mural" className={linkNav}>
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.8}
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.75 4.5h16.5v15H3.75zM3.75 9.75h16.5M3.75 15h16.5M9 4.5v5.25M15 9.75V15M8.25 15v4.5M14.25 15v4.5"
                  />
                </svg>
                Mi mural
              </NavLink>
            </div>

            <div className="order-2 ml-auto flex shrink-0 items-center gap-2 sm:order-3 sm:ml-0 sm:gap-3">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuPerfilAbierto((abierto) => !abierto)}
                  className="flex items-center gap-2 rounded-full"
                  aria-label="Abrir menú de perfil"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-cft-naranja to-cft-coral text-xs font-bold text-white">
                  {usuario.name?.[0]?.toUpperCase() || 'U'}
                  </span>
                  <span className="hidden max-w-32 truncate text-sm font-medium text-cft-carbon sm:inline">
                    {usuario.name} {usuario.lastName}
                  </span>
                  <svg className="hidden h-4 w-4 text-neutral-400 sm:block" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                  </svg>
                </button>
                {menuPerfilAbierto && (
                  <div className="absolute right-0 z-30 mt-2 w-52 overflow-hidden rounded-2xl border border-neutral-200 bg-white py-1 shadow-xl">
                    <NavLink
                      to="/perfil"
                      onClick={() => setMenuPerfilAbierto(false)}
                      className="block px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-100"
                    >
                      Ver mi perfil
                    </NavLink>
                    <NavLink
                      to="/mis-companeros"
                      onClick={() => setMenuPerfilAbierto(false)}
                      className="block px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-100"
                    >
                      Mis compañeros
                    </NavLink>
                  </div>
                )}
              </div>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotificacionesAbiertas((abiertas) => !abiertas)}
                  aria-label="Notificaciones"
                  className="relative flex h-9 w-9 items-center justify-center rounded-full border border-neutral-300 text-neutral-600 transition-colors hover:bg-neutral-100"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
                  </svg>
                  {notificaciones.length > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-cft-coral px-1 text-[10px] font-bold text-white">
                      {notificaciones.length > 9 ? '9+' : notificaciones.length}
                    </span>
                  )}
                </button>
                {notificacionesAbiertas && (
                  <div className="absolute right-0 z-20 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl">
                    <div className="flex items-center justify-between border-b border-neutral-100 px-4 py-3">
                      <h2 className="text-sm font-bold text-cft-carbon">Notificaciones</h2>
                      {notificaciones.length > 0 && (
                        <button type="button" onClick={() => setNotificaciones([])} className="text-xs font-semibold text-cft-naranja hover:text-cft-coral">
                          Marcar todas como leídas
                        </button>
                      )}
                    </div>
                    {notificaciones.length === 0 ? (
                      <p className="px-4 py-8 text-center text-sm text-neutral-500">No tienes nuevas notificaciones.</p>
                    ) : (
                      <div className="max-h-80 divide-y divide-neutral-100 overflow-y-auto">
                        {notificaciones.map((notificacion) => (
                          <div key={notificacion.id} className="px-4 py-3 text-sm text-neutral-700">
                            {notificacion.texto}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={salir}
                aria-label="Cerrar sesión"
                className="flex items-center gap-1.5 rounded-full border border-neutral-300 px-3.5 py-2 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-cft-carbon"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.8}
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9"
                  />
                </svg>
                Salir
              </button>
            </div>
          </nav>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-10">
          <Routes>
            <Route
              path="/"
              element={
                <Publicaciones usuario={usuario} alExpirarSesion={salir} />
              }
            />
            <Route
              path="/mi-mural"
              element={
                <MiMural usuario={usuario} alExpirarSesion={salir} />
              }
            />
            <Route
              path="/mi-mural/:id"
              element={
                <Mural usuario={usuario} alExpirarSesion={salir} />
              }
            />
            <Route
              path="/perfil"
              element={
                <Perfil
                  usuario={usuario}
                  alActualizarUsuario={actualizarUsuario}
                  alExpirarSesion={salir}
                />
              }
            />
            <Route
              path="/mis-companeros"
              element={<MisCompaneros alExpirarSesion={salir} />}
            />
            <Route
              path="/publicaciones"
              element={<Navigate to="/" replace />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </HashRouter>
  )
}

export default App
