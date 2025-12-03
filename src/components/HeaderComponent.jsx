// src/components/HeaderComponent.jsx
import React, { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ShoppingBasket,
  Boxes,
  Tag,
  HandPlatter,
  IdCardLanyard,
  Users,
  UserRoundPlus,
  UtensilsCrossed,
  HousePlus,
  LogOut,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getCurrentUser, logout } from "../Service/AuthService";

export const HeaderComponent = ({ children }) => {
  const [open, setOpen] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  // Usuario logueado
  const [user, setUser] = useState(() => getCurrentUser());

  // Releer usuario cuando cambie la ruta (por si hizo login/logout)
  useEffect(() => {
    setUser(getCurrentUser());
  }, [location.pathname]);

  const HIDE_SIDEBAR_ROUTES = ["/", "/login"]; // 👈 ya NO incluye "/acceso-denegado"
const hideSidebar = HIDE_SIDEBAR_ROUTES.includes(location.pathname);

  const Menus = [
    { title: "Clientes", icon: Users, path: "/cliente" },
    { title: "Nuevo cliente", icon: UserRoundPlus, path: "/cliente/nuevo" },
    { title: "Productos", icon: Boxes, path: "/productos", gap: true },
    { title: "Tipo producto", icon: Tag, path: "/tipos" },
    { title: "Ventas", icon: ShoppingBasket, path: "/venta" },
    { title: "Mesas", icon: HandPlatter, path: "/mesa" },
    { title: "Empleados", icon: IdCardLanyard, path: "/empleado" },
    { title: "Reservas", icon: HousePlus, path: "/reserva" },
  ];

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // Rol principal (soporta user.role, user.roles = ["X"] o user.roles = "X")
  const mainRole = user
    ? user.role ||
      (Array.isArray(user.roles) ? user.roles[0] : user.roles) ||
      "SIN ROL"
    : null;

  // ⛔ En login/denegado: solo el contenido, sin sidebar
  if (hideSidebar) {
    return (
      <div className="min-h-screen w-screen m-0 p-0 overflow-auto bg-gray-50">
        {children}
      </div>
    );
  }

  // ✅ Layout normal con Sidebar (usuario/rol/botón abajo)
  return (
    <div className="flex h-screen w-screen m-0 p-0 overflow-hidden">
      {/* Sidebar */}
      <div
        className={`${
          open ? "w-72" : "w-20"
        } bg-gray-900 p-5 pt-8 relative duration-300 flex flex-col h-full`}
      >
        {/* Botón toggle */}
        <div
          className={`absolute cursor-pointer -right-3 top-9 w-7 h-7 bg-white border-2 border-gray-900 rounded-full flex items-center justify-center ${
            !open && "rotate-180"
          }`}
          onClick={() => setOpen(!open)}
        >
          {open ? (
            <ChevronLeft size={16} className="text-gray-900" />
          ) : (
            <ChevronRight size={16} className="text-gray-900" />
          )}
        </div>

        {/* Logo */}
        <div className="flex-shrink-0">
          <Link to="/" className="flex gap-x-4 items-center">
            <div
              className={`cursor-pointer duration-500 ${
                open && "rotate-[360deg]"
              }`}
            >
              <UtensilsCrossed size={32} className="text-pink-400" />
            </div>
            <h1
              className={`text-white origin-left font-bold text-xl duration-200 ${
                !open && "scale-0"
              }`}
            >
              Restaurant
            </h1>
          </Link>
        </div>

        {/* Menú */}
        <nav className="flex-1 overflow-y-auto mt-6">
          <ul>
            {Menus.map((Menu, index) => {
              const IconComponent = Menu.icon;
              const active = isActive(Menu.path);
              return (
                <li
                  key={index}
                  className={`flex rounded-md p-3 cursor-pointer hover:bg-gray-800 text-gray-300 text-sm items-center gap-x-4 
                  ${Menu.gap ? "mt-1" : "mt-1"} ${
                    active && "bg-pink-600 text-white"
                  }`}
                >
                  <Link
                    to={Menu.path}
                    className="flex items-center gap-x-4 w-full"
                  >
                    <IconComponent
                      size={20}
                      className={active ? "text-white" : "text-pink-400"}
                    />
                    <span
                      className={`${
                        !open && "hidden"
                      } origin-left duration-200 font-medium`}
                    >
                      {Menu.title}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* 👇 Zona inferior con usuario / rol / botón cerrar sesión */}
        {user && (
          <div className="mt-4 pt-4 border-t border-gray-800 text-gray-300">
            <div className="flex items-center gap-3">
              {/* Datos de usuario (solo texto cuando está abierta) */}
              <div className={`${!open && "hidden"} flex-1 min-w-0`}>
                <div className="font-semibold text-sm text-white truncate">
                  {user.nombre || user.username}
                </div>
                <div className="text-[11px] text-gray-400 uppercase tracking-wide truncate">
                  {mainRole}
                </div>
              </div>

              {/* Botón cerrar sesión */}
              <button
                onClick={handleLogout}
                className="flex items-center justify-center w-9 h-9 rounded-full bg-pink-600 text-white hover:bg-pink-500 transition-colors flex-shrink-0"
                title="Cerrar sesión"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Contenido principal */}
      <div className="flex-1 flex flex-col min-h-0 w-full">
        <main className="flex-1 overflow-auto bg-gray-50 w-full h-full">
          {children}
        </main>
      </div>
    </div>
  );
};
