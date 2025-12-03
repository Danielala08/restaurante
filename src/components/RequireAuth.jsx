import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { getCurrentUser } from "../Service/AuthService";

/**
 * Protege rutas según roles.
 * Uso:
 * <Route element={<RequireAuth allowedRoles={["ADMINISTRADOR", "CAJERO"]} />}>
 *   <Route path="/venta" element={<ListVentaComponent />} />
 * </Route>
 */
const RequireAuth = ({ allowedRoles = [] }) => {
  const user = getCurrentUser();
  const location = useLocation();

  // Si no hay usuario -> al login
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Normalizar roles (array de strings)
  let roles = [];

  if (Array.isArray(user.roles)) {
    roles = user.roles;
  } else if (typeof user.roles === "string") {
    roles = user.roles
      .split(",")
      .map((r) => r.trim())
      .filter(Boolean);
  }

  // role principal también cuenta
  if (user.role && !roles.includes(user.role)) {
    roles.push(user.role);
  }

  // Si no se pasan allowedRoles, deja pasar
  const hasAccess =
    !allowedRoles || allowedRoles.length === 0
      ? true
      : roles.some((r) => allowedRoles.includes(r));

  if (!hasAccess) {
    return <Navigate to="/acceso-denegado" replace />;
  }

  return <Outlet />;
};

export default RequireAuth;
