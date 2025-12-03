// src/assets/Service/AuthService.js
import axios from "axios";

const API = "http://136.111.60.164:8083";

/* ========== Helpers internos ========== */
function setAuthHeader(token) {
  if (token) axios.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete axios.defaults.headers.common.Authorization;
}

export function getToken() {
  return localStorage.getItem("token");
}

export function getCurrentUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Normaliza la forma del usuario para que el frontend sea estable
 * Soporta:
 *  - Antiguo: { id, nombre, username, roles: [...] }
 *  - Nuevo:  { usuario: { idusuario, username, nombre?, perfil: { perfil } } }
 */
/**
 * Normaliza la forma del usuario para que el frontend sea estable.
 *
 * Soporta:
 *  1) { token, id, username, roles: "ADMIN" }
 *  2) { token, id, username, roles: ["ADMIN", "USER"] }
 *  3) { token, usuario: { idusuario, username, nombre, perfil: { perfil }, roles?: [...] } }
 */
function normalizeUserFromLoginResponse(data) {
  const u = data?.usuario ?? data ?? {};

  // id y username
  const id =
    u.idusuario ??
    u.id ??
    data?.idusuario ??
    data?.id ??
    null;

  const username =
    u.username ??
    data?.username ??
    null;

  const nombre =
    u.nombre ??
    data?.nombre ??
    username ??
    null;

  // ----- Roles -----
  let rolesArr = [];

  // Puede venir en varios lados
  const rawRoles = u.roles ?? data?.roles;

  if (Array.isArray(rawRoles)) {
    // casos: ["ADMIN", "USER"]
    rolesArr = rawRoles;
  } else if (typeof rawRoles === "string") {
    // casos: "CLIENTE" o "ADMIN,USER"
    rolesArr = rawRoles
      .split(",")
      .map((r) => r.trim())
      .filter(Boolean);
  }

  // También soporta perfil.perfil
  const fromPerfil = u.perfil?.perfil ?? data?.perfil?.perfil ?? null;

  if (fromPerfil && !rolesArr.includes(fromPerfil)) {
    rolesArr.unshift(fromPerfil);
  }

  const role = fromPerfil ?? (rolesArr.length > 0 ? rolesArr[0] : null);

  return {
    id,
    username,
    nombre,
    role,   // ej. "CLIENTE"
    roles: rolesArr, // ej. ["CLIENTE"]
  };
}

/* ========== API Auth público ========== */
export async function login(username, password) {
  const { data } = await axios.post(`${API}/auth/login`, { username, password });

  // token obligatorio
  const token = data?.token;
  if (!token) throw new Error("Respuesta de login sin token");

  // normaliza usuario según tu nuevo modelo
  const user = normalizeUserFromLoginResponse(data);

  // guarda token y user
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));

  // setea header por defecto
  setAuthHeader(token);

  return { token, user };
}

export function logout() {
  setAuthHeader(null);
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

/* ========== Rehidratar auth al cargar ========== */
const existing = getToken();
if (existing) setAuthHeader(existing);

/* ========== Interceptor global 403 ========== */
/* ========== Interceptor global 403 ========== */
axios.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || "";

    if (status === 403) {
      const isLogin = url.includes("/auth/login");
      if (!isLogin) {
        // Solo redirige a acceso denegado, PERO no cierra sesión
        if (window.location.pathname !== "/acceso-denegado") {
          window.location.href = "/acceso-denegado";
        }
      }
    }

    return Promise.reject(error);
  }
);

