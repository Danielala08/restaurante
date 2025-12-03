import React, { useEffect, useState } from "react";
import { getEmpleadoById, actualizarEmpleado } from "../Service/EmpleadoService";
import { useNavigate, useParams, Link } from "react-router-dom";

const EditEmpleadoComponent = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // /empleado/editar/:id

  const [form, setForm] = useState({
    nombre: "",
    puesto: "",
    username: "",
    password: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Puestos que tendrán usuario en el micro de seguridad
  const puestosConAcceso = ["ADMINISTRADOR", "SUPERVISOR", "CAJERO", "MESERO"];

  const puestoRequiereUsuario = () => {
    if (!form.puesto) return false;
    return puestosConAcceso.includes(form.puesto.toUpperCase());
  };

  // Cargar datos actuales del empleado
  useEffect(() => {
    setError("");
    getEmpleadoById(id)
      .then((res) => {
        const data = res.data || {};
        setForm({
          nombre: data.nombre ?? "",
          puesto: data.puesto ?? "",
          // El backend no devuelve username/password, se quedan vacíos
          username: "",
          password: "",
        });
      })
      .catch((err) => {
        console.error("GET /api/empleados/{id} ERROR:", err?.response);
        setError("No se pudo cargar el empleado.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  // Manejadores de input
  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  // Guardar cambios
  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.nombre.trim()) {
      return setError("El nombre es obligatorio.");
    }
    if (!form.puesto) {
      return setError("Debes seleccionar un puesto.");
    }

    // Si el puesto requiere acceso, username y password son obligatorios
    if (puestoRequiereUsuario()) {
      if (!form.username.trim() || !form.password.trim()) {
        return setError(
          "Para este puesto se requiere nombre de usuario y contraseña."
        );
      }
    }

    const payload = {
      nombre: form.nombre.trim(),
      puesto: form.puesto,
      username: form.username?.trim() || null,
      password: form.password?.trim() || null,
    };

    try {
      setSaving(true);
      await actualizarEmpleado(id, payload); // PUT /api/empleados/{id} con EmpleadoRegistroDto
      navigate("/empleado");
    } catch (err) {
      console.error(
        "PUT /api/empleados/{id} ERROR:",
        err?.response?.status,
        err?.response?.data
      );
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "No se pudo actualizar el empleado";
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  // Pantalla de carga
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-pink-200 to-pink-500 p-6">
        <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm text-center">
          <p className="text-pink-600 font-semibold">Cargando empleado…</p>
        </div>
      </div>
    );
  }

  // UI principal
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-pink-200 to-pink-500 p-6">
      <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-3xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold text-pink-600">
            Editar Empleado
          </h2>
          <Link
            to="/empleado"
            className="bg-pink-100 hover:bg-pink-200 text-pink-800 px-4 py-2 rounded-lg transition"
          >
            ← Volver
          </Link>
        </div>

        {/* Error global */}
        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {/* Formulario */}
        <form onSubmit={onSubmit} className="space-y-5">
          {/* Nombre */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre *
            </label>
            <input
              type="text"
              name="nombre"
              value={form.nombre}
              onChange={onChange}
              className="w-full rounded-xl border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-300"
              placeholder="Nombre completo"
            />
          </div>

          {/* Puesto */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Puesto *
            </label>
            <select
              name="puesto"
              value={form.puesto}
              onChange={onChange}
              className="w-full rounded-xl border border-gray-200 px-4 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-pink-300"
            >
              <option value="">— Selecciona un puesto —</option>
              <option value="Mesero">Mesero</option>
              <option value="Cocinero">Cocinero</option>
              <option value="Cajero">Cajero</option>
              <option value="Administrador">Administrador</option>
              <option value="Supervisor">Supervisor</option>
            </select>
          </div>

          {/* Username */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre de usuario{" "}
              {puestoRequiereUsuario() && (
                <span className="text-pink-600">*</span>
              )}
            </label>
            <input
              type="text"
              name="username"
              value={form.username}
              onChange={onChange}
              className="w-full rounded-xl border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-300"
              placeholder="Ej. mesero1, adminJuan, etc."
            />
            {!puestoRequiereUsuario() && (
              <p className="text-xs text-gray-500 mt-1">
                Para puestos sin acceso puedes dejar este campo vacío.
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Contraseña{" "}
              {puestoRequiereUsuario() && (
                <span className="text-pink-600">*</span>
              )}
            </label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={onChange}
              className="w-full rounded-xl border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-300"
              placeholder="Contraseña de acceso"
            />
            {!puestoRequiereUsuario() && (
              <p className="text-xs text-gray-500 mt-1">
                Solo es obligatoria para puestos con acceso al sistema.
              </p>
            )}
          </div>

          {/* Botones */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="bg-pink-600 hover:bg-pink-700 disabled:opacity-60 text-white px-5 py-2 rounded-xl shadow-md transition"
            >
              {saving ? "Guardando..." : "Guardar cambios"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/empleado")}
              className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-5 py-2 rounded-xl transition"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditEmpleadoComponent;
