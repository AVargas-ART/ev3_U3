import { apiFetch } from './api'

// GET /users → devuelve la lista de usuarios registrados
export async function obtenerUsuarios() {
  const datos = await apiFetch('/users', {}, 'No se pudieron obtener los usuarios')
  return datos.users
}

// todas las llamadas de amigos exigen token (apiFetch lo agrega solo)

// GET /users/search?q=<texto> → { users } con { id, name, lastName }
// (mínimo 2 caracteres, máximo 20 resultados, nunca incluye el correo)
export async function buscarUsuarios(texto) {
  const datos = await apiFetch(
    `/users/search?q=${encodeURIComponent(texto)}`,
    {},
    'No se pudieron buscar usuarios',
  )
  return datos.users
}

// GET /users/me/following → { following } con los usuarios que sigo
export async function obtenerAmigos() {
  const datos = await apiFetch(
    '/users/me/following',
    {},
    'No se pudieron obtener tus amigos',
  )
  return datos.following
}

// GET /users/me/followers → { followers } con los usuarios que me siguen
export async function obtenerSeguidores() {
  const datos = await apiFetch(
    '/users/me/followers',
    {},
    'No se pudieron obtener tus seguidores',
  )
  return datos.followers
}

// GET /auth/me → perfil completo del usuario autenticado
export async function obtenerMiPerfil() {
  const datos = await apiFetch(
    '/auth/me',
    {},
    'No se pudo obtener tu perfil',
  )
  return datos.user
}

// PUT /auth/me → edita nombre, apellido y RUT
export async function actualizarMiPerfil(datosPerfil) {
  return apiFetch(
    '/auth/me',
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datosPerfil),
    },
    'No se pudo actualizar tu perfil',
  )
}

// PUT /auth/me/password → cambio seguro de contraseña
export async function cambiarPassword(datosPassword) {
  return apiFetch(
    '/auth/me/password',
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datosPassword),
    },
    'No se pudo cambiar la contraseña',
  )
}

// POST /users/:id/follow → { following: true, followersCount }
// 409 = ya lo sigo (el estado queda correcto igual)
export async function seguirUsuario(usuarioId) {
  return apiFetch(
    `/users/${usuarioId}/follow`,
    { method: 'POST' },
    'No se pudo seguir al usuario',
  )
}

// DELETE /users/:id/follow → { following: false, followersCount }
// 409 = no lo sigo (el estado queda correcto igual)
export async function dejarDeSeguirUsuario(usuarioId) {
  return apiFetch(
    `/users/${usuarioId}/follow`,
    { method: 'DELETE' },
    'No se pudo dejar de seguir al usuario',
  )
}

// POST /auth/login → inicia sesión y devuelve { user, token }
export async function iniciarSesion(credenciales) {
  return apiFetch(
    '/auth/login',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credenciales),
    },
    'No se pudo iniciar sesión',
  )
}

// POST /auth/register → crea una cuenta pendiente y envía un código de verificación
export async function registrarUsuario(usuario) {
  return apiFetch(
    '/auth/register',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }, // avisamos que enviamos JSON
      body: JSON.stringify(usuario), // el body debe viajar como texto
    },
    'No se pudo registrar el usuario',
  )
}

// POST /auth/verify-email → verifica el correo y devuelve { user, token }
export async function verificarCorreo(email, code) {
  return apiFetch(
    '/auth/verify-email',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code }),
    },
    'No se pudo verificar el correo',
  )
}

// POST /auth/resend-verification → solicita un nuevo código de verificación
export async function reenviarCodigoVerificacion(email) {
  return apiFetch(
    '/auth/resend-verification',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    },
    'No se pudo reenviar el código',
  )
}

// POST /auth/forgot-password
// El backend debe responder siempre con éxito para evitar revelar si un
// correo existe. Cuando el usuario exista, envía un enlace con token temporal.
export async function solicitarRestablecimiento(email) {
  return apiFetch(
    '/auth/forgot-password',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    },
    'No se pudo solicitar el restablecimiento',
  )
}

// POST /auth/reset-password
// El token debe ser de un solo uso, tener expiración corta y almacenarse
// de forma segura en el backend (hash); nunca debe quedar en el usuario.
export async function restablecerPassword(token, password) {
  return apiFetch(
    '/auth/reset-password',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password }),
    },
    'No se pudo restablecer la contraseña',
  )
}
