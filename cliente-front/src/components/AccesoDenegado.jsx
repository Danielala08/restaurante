// src/assets/components/AccesoDenegado.jsx
import { useNavigate } from "react-router-dom";
import { logout } from "../Service/AuthService";
import { ShieldAlert, LogIn, X } from "lucide-react";

export default function AccesoDenegado() {
  const navigate = useNavigate();

  const irAlLogin = () => {
    // Aquí sí tiene sentido cerrar sesión porque la persona decide ir al login
    logout();
    navigate("/login", { replace: true });
  };

  const cerrar = () => {
    // Solo regresar a la pantalla anterior o a inicio, SIN logout
    // navigate(-1);
    navigate("/", { replace: true });
  };

  return (
    <div className="w-full h-full flex items-center justify-center p-6">
      <div className="max-w-lg w-full">
        <div className="bg-white border border-rose-100 shadow-xl rounded-2xl p-8">
          {/* Icono + título */}
          <div className="text-center">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 shadow">
              <ShieldAlert className="h-7 w-7" />
            </div>

            <h1 className="mt-4 text-2xl font-extrabold text-slate-800">
              Acceso denegado
            </h1>

            <span className="mt-2 inline-flex items-center gap-2 rounded-full bg-rose-50 px-3 py-1 text-rose-700 text-xs font-semibold border border-rose-100">
               • No estás autorizado •
            </span>

            <p className="mt-4 text-slate-600 text-sm">
              No tienes permisos para acceder a esta página.  
              Puedes seguir navegando por el sistema desde el menú lateral.
            </p>
          </div>

          {/* Botones */}
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            

            <button
              type="button"
              onClick={irAlLogin}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-semibold shadow-lg"
            >
              <LogIn className="h-5 w-5" />
              Ir al login
            </button>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} — Sistema de gestión
        </p>
      </div>
    </div>
  );
}
