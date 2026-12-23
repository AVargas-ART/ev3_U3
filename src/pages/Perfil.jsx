import { useEffect, useState } from 'react'
import { cambiarPassword, obtenerMiPerfil, actualizarMiPerfil } from '../services/usuario'

export default function Perfil({ usuario, alActualizarUsuario, alExpirarSesion }) {
  const [perfil, setPerfil] = useState(null)
  const [datos, setDatos] = useState({ name: '', lastName: '', rut: '' })
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '', repetir: '' })
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [guardandoPassword, setGuardandoPassword] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  const [errorPassword, setErrorPassword] = useState('')

  useEffect(() => {
    obtenerMiPerfil()
      .then((data) => {
        setPerfil(data)
        setDatos({ name: data.name || '', lastName: data.lastName || '', rut: data.rut || '' })
      })
      .catch((e) => {
        if (e.status === 401) alExpirarSesion?.()
        else setError(e.message)
      })
      .finally(() => setCargando(false))
  }, [alExpirarSesion])

  async function guardarDatos(e) {
    e.preventDefault()
    setGuardando(true)
    setMensaje('')
    setError('')
    try {
      const cambios = {
        name: datos.name,
        lastName: datos.lastName,
        ...(datos.rut.trim() ? { rut: datos.rut.trim() } : {}),
      }
      const respuesta = await actualizarMiPerfil(cambios)
      setPerfil(respuesta.user)
      alActualizarUsuario?.(respuesta.user)
      setMensaje('Datos actualizados correctamente.')
    } catch (e) {
      if (e.status === 401) alExpirarSesion?.()
      else setError(e.message)
    } finally {
      setGuardando(false)
    }
  }

  async function guardarPassword(e) {
    e.preventDefault()
    setErrorPassword('')
    setMensaje('')
    if (password.newPassword !== password.repetir) {
      setErrorPassword('Las contraseñas nuevas no coinciden.')
      return
    }
    setGuardandoPassword(true)
    try {
      await cambiarPassword({
        currentPassword: password.currentPassword,
        newPassword: password.newPassword,
      })
      setPassword({ currentPassword: '', newPassword: '', repetir: '' })
      setMensaje('Contraseña cambiada correctamente.')
    } catch (e) {
      if (e.status === 401) alExpirarSesion?.()
      else setErrorPassword(e.message)
    } finally {
      setGuardandoPassword(false)
    }
  }

  if (cargando) {
    return <div className="mx-auto max-w-2xl rounded-3xl border border-neutral-200 bg-white p-8 text-center text-sm text-neutral-500">Cargando perfil…</div>
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-cft-naranja to-cft-coral text-xl font-bold text-white">
            {perfil?.name?.[0]?.toUpperCase() || usuario.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-cft-carbon">{perfil?.name} {perfil?.lastName}</h1>
            <p className="mt-1 text-sm text-neutral-500">{perfil?.email}</p>
            <p className="mt-1 text-xs text-neutral-400">
              {perfil?.followersCount ?? 0} seguidores · {perfil?.followingCount ?? 0} siguiendo
            </p>
          </div>
        </div>
      </header>

      {mensaje && <div className="rounded-2xl border border-green-200 bg-green-50 px-5 py-3 text-sm text-green-700">{mensaje}</div>}
      {error && <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-3 text-sm text-red-700">{error}</div>}

      <form onSubmit={guardarDatos} className="space-y-4 rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-cft-carbon">Datos personales</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium text-neutral-700">Nombre
            <input required minLength={2} value={datos.name} onChange={(e) => setDatos({ ...datos, name: e.target.value })} className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2.5 outline-none focus:border-cft-naranja" />
          </label>
          <label className="text-sm font-medium text-neutral-700">Apellido
            <input required minLength={2} value={datos.lastName} onChange={(e) => setDatos({ ...datos, lastName: e.target.value })} className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2.5 outline-none focus:border-cft-naranja" />
          </label>
        </div>
        <label className="block text-sm font-medium text-neutral-700">RUT
          <input value={datos.rut} onChange={(e) => setDatos({ ...datos, rut: e.target.value })} placeholder="12.345.678-9" className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2.5 outline-none focus:border-cft-naranja" />
        </label>
        <label className="block text-sm font-medium text-neutral-700">Correo
          <input value={perfil?.email || ''} disabled className="mt-1 w-full rounded-xl border border-neutral-200 bg-neutral-100 px-3 py-2.5 text-neutral-500" />
        </label>
        <button disabled={guardando} className="rounded-full bg-cft-naranja px-5 py-2.5 text-sm font-bold text-white hover:bg-cft-coral disabled:opacity-60">
          {guardando ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </form>

      <form onSubmit={guardarPassword} className="space-y-4 rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-cft-carbon">Seguridad</h2>
        {errorPassword && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">{errorPassword}</div>}
        <label className="block text-sm font-medium text-neutral-700">Contraseña actual
          <input type="password" required value={password.currentPassword} onChange={(e) => setPassword({ ...password, currentPassword: e.target.value })} className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2.5 outline-none focus:border-cft-naranja" />
        </label>
        <label className="block text-sm font-medium text-neutral-700">Nueva contraseña
          <input type="password" required minLength={6} value={password.newPassword} onChange={(e) => setPassword({ ...password, newPassword: e.target.value })} className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2.5 outline-none focus:border-cft-naranja" />
        </label>
        <label className="block text-sm font-medium text-neutral-700">Repetir nueva contraseña
          <input type="password" required minLength={6} value={password.repetir} onChange={(e) => setPassword({ ...password, repetir: e.target.value })} className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2.5 outline-none focus:border-cft-naranja" />
        </label>
        <button disabled={guardandoPassword} className="rounded-full border border-cft-naranja px-5 py-2.5 text-sm font-bold text-cft-naranja hover:bg-cft-durazno/20 disabled:opacity-60">
          {guardandoPassword ? 'Cambiando…' : 'Cambiar contraseña'}
        </button>
      </form>
    </div>
  )
}
