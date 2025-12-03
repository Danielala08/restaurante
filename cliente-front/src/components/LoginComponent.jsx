// src/assets/components/LoginComponent.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../Service/AuthService";
import { Eye, EyeOff, Lock, UserRound } from "lucide-react";

export default function LoginComponent() {
  const [form, setForm] = useState({ username: "", password: "" });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const onChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form.username.trim(), form.password);
      navigate("/productos", { replace: true });
    } catch (err) {
      setError("Usuario o contraseña incorrectos");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden">
      {/* Fondo con gradiente llamativo */}
      <div className="absolute inset-0 bg-gradient-to-br from-pink-200 via-pink-200 to-rose-200" />
      <div className="absolute -top-20 -left-20 h-96 w-96 rounded-full blur-3xl opacity-50 bg-pink-400" />
      <div className="absolute -bottom-24 -right-24 h-[28rem] w-[28rem] rounded-full blur-3xl opacity-40 bg-pink-400" />

      {/* Tarjeta principal */}
      <div className="relative z-10 w-full max-w-md">
        <div className="backdrop-blur-xl bg-white/70 shadow-2xl rounded-2xl p-8 border border-white/60">
          {/* Branding */}
          <div className="text-center mb-6">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-pink-500 text-white shadow-lg">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-800">
              Bienvenido
            </h1>
            <p className="text-slate-600 text-sm">
              Ingresa con tus credenciales
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Formulario */}
          <form onSubmit={onSubmit} className="space-y-4">
            {/* Usuario */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Usuario
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                  <UserRound className="h-5 w-5" />
                </span>
                <input
                  name="username"
                  value={form.username}
                  onChange={onChange}
                  autoFocus
                  autoComplete="username"
                  className="w-full pl-11 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white/80 focus:bg-white outline-none ring-0 focus:border-pink-400 focus:shadow-[0_0_0_4px_rgba(236,72,153,0.15)] transition"
                  placeholder="Tu usuario"
                />
              </div>
            </div>

            {/* Contraseña */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Contraseña
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                  <Lock className="h-5 w-5" />
                </span>
                <input
                  type={showPwd ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={onChange}
                  autoComplete="current-password"
                  className="w-full pl-11 pr-11 py-2.5 rounded-xl border border-slate-200 bg-white/80 focus:bg-white outline-none ring-0 focus:border-pink-400 focus:shadow-[0_0_0_4px_rgba(236,72,153,0.15)] transition"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((s) => !s)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-slate-700"
                  aria-label={showPwd ? "Ocultar contraseña" : "Ver contraseña"}
                >
                  {showPwd ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Botón */}
            <button
              disabled={loading || !form.username || !form.password}
              className={`w-full py-3 rounded-xl text-white font-semibold shadow-lg transition
              ${
                loading || !form.username || !form.password
                  ? "bg-pink-300 cursor-not-allowed"
                  : "bg-pink-500 hover:bg-pink-600"
              }`}
            >
              {loading ? "Entrando..." : "Entrar"}
            </button>
          </form>

          {/* Extras: Crear cuenta como cliente */}
          <div className="mt-4 text-center text-xs text-slate-500">
            ¿Aún no tienes cuenta?
            <button
              type="button"
              onClick={() => navigate("/cliente/nuevo")}
              className="ml-1 text-pink-600 font-semibold hover:underline"
            >
              Crear cuenta como cliente
            </button>
          </div>
        </div>

        {/* Pie sutil */}
        <p className="mt-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} — Sistema de gestión
        </p>
      </div>
    </div>
  );
}
