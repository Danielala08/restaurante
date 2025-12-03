import React, { useEffect, useState } from "react";
import { getCliente, updateCliente } from "../Service/ClienteService";
import { useParams, useNavigate, Link } from "react-router-dom";

const EditClienteComponent = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nombreCliente: "",
    telefono: "",
    correo: "",
    username: "",
    password: "",
  });

  const [initialUsername, setInitialUsername] = useState(""); // ✅ username original
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setError("");
    setLoading(true);
    getCliente(id)
      .then((res) => {
        const data = res.data || {};

        const userFromApi =
          data.username ??
          data.usuario?.username ??
          data.userName ??
          "";

        setForm((f) => ({
          ...f,
          nombreCliente: data.nombreCliente ?? data.nombre ?? "",
          telefono: (data.telefono ?? "").toString(),
          correo: data.correo ?? "",
          username: userFromApi,
          password: "", // nunca precargar contraseña
        }));

        setInitialUsername(userFromApi); // ✅ guardamos original
      })
      .catch((err) => {
        console.error("Error al cargar cliente:", err);
        setError("No se pudo cargar el cliente");
      })
      .finally(() => setLoading(false));
  }, [id]);

  // Teléfono igual que en create
  const handleTelefonoChange = (e) => {
    const valor = e.target.value;
    const soloDigitos = valor.replace(/\D/g, "");
    if (soloDigitos.length <= 10) {
      setForm((f) => ({ ...f, telefono: soloDigitos }));
    }
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const validar = () => {
    if (!form.nombreCliente.trim()) return "El nombre es obligatorio.";

    if (!form.telefono.trim()) return "El teléfono es obligatorio.";
    if (!/^\d{10}$/.test(form.telefono))
      return "El número de teléfono debe tener exactamente 10 dígitos numéricos.";

    if (!form.correo.trim()) return "El correo es obligatorio.";
    const regexCorreo = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    if (!regexCorreo.test(form.correo))
      return "El correo no es válido.";

    const u = form.username.trim();
    const p = form.password.trim();

    // ✅ si escribes contraseña, debe haber username
    if (p && !u) {
      return "Para cambiar contraseña debes tener un usuario.";
    }

    // ✅ si cambiaste el username, exiges contraseña
    if (u !== initialUsername && !p) {
      return "Si cambias el usuario, también debes escribir contraseña.";
    }

    return "";
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const msg = validar();
    if (msg) return setError(msg);

    const payload = {
      nombreCliente: form.nombreCliente.trim(),
      telefono: form.telefono.trim(),
      correo: form.correo.trim(),
    };

    const u = form.username.trim();
    const p = form.password.trim();

    // ✅ si hay password, mandamos ambos (permite cambiar password aunque username sea el mismo)
    if (p) {
      payload.username = u;
      payload.password = p;
    }

    try {
      setSaving(true);
      await updateCliente(id, payload);
      alert("Cliente actualizado con éxito ✅");
      navigate("/cliente");
    } catch (err) {
      console.error("Error al actualizar cliente:", err);
      setError(
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "No se pudo actualizar el cliente ❌"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-pink-200 via-pink-300 to-pink-400">
        <div className="text-pink-800 font-semibold text-lg">
          Cargando cliente...
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-pink-200 via-pink-300 to-pink-400">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold text-center text-pink-700">
            Editar Cliente
          </h2>
          <Link
            to="/cliente"
            className="text-pink-600 text-sm font-medium hover:underline"
          >
            ← Volver
          </Link>
        </div>

        {error && (
          <div className="bg-red-100 text-red-700 border border-red-400 px-3 py-2 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-5">
          {/* Nombre */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Nombre
            </label>
            <input
              type="text"
              name="nombreCliente"
              value={form.nombreCliente}
              onChange={onChange}
              required
              className="w-full rounded-xl border border-gray-300 px-3 py-2 shadow-sm focus:border-pink-500 focus:ring focus:ring-pink-200"
              placeholder="Ej. Ana Martínez"
            />
          </div>

          {/* Teléfono */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Teléfono <span className="text-xs text-gray-500">(10 dígitos)</span>
            </label>
            <input
              type="tel"
              name="telefono"
              value={form.telefono}
              onChange={handleTelefonoChange}
              required
              maxLength={10}
              className="w-full rounded-xl border border-gray-300 px-3 py-2 shadow-sm focus:border-pink-500 focus:ring focus:ring-pink-200"
              placeholder="Ej. 7471234567"
            />
            <p className="text-xs text-gray-500 mt-1">
              {form.telefono.length}/10 dígitos
            </p>
          </div>

          {/* Correo */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Correo
            </label>
            <input
              type="email"
              name="correo"
              value={form.correo}
              onChange={onChange}
              required
              className="w-full rounded-xl border border-gray-300 px-3 py-2 shadow-sm focus:border-pink-500 focus:ring focus:ring-pink-200"
              placeholder="Ej. ejemplo@correo.com"
            />
          </div>

          {/* Usuario */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Usuario (opcional)
            </label>
            <input
              type="text"
              name="username"
              value={form.username}
              onChange={onChange}
              className="w-full rounded-xl border border-gray-300 px-3 py-2 shadow-sm focus:border-pink-500 focus:ring focus:ring-pink-200"
              placeholder="Ej. ana.martinez"
            />
            <p className="text-xs text-gray-500 mt-1">
              Si lo cambias, escribe también contraseña.
            </p>
          </div>

          {/* Contraseña */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Contraseña (opcional)
            </label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={onChange}
              className="w-full rounded-xl border border-gray-300 px-3 py-2 shadow-sm focus:border-pink-500 focus:ring focus:ring-pink-200"
              placeholder="Ingresa contraseña para cambiar usuario o contraseña"
            />
            <p className="text-xs text-gray-500 mt-1">
              Si escribes contraseña, se actualiza su cuenta.
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-pink-600 text-white font-semibold py-3 rounded-xl shadow-lg hover:bg-pink-700 hover:shadow-xl transition-all duration-300 disabled:opacity-60"
          >
            {saving ? "Guardando..." : "Guardar Cambios"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/cliente")}
            className="w-full bg-gray-100 text-gray-800 font-semibold py-3 rounded-xl shadow hover:bg-gray-200 transition-all duration-300"
          >
            Cancelar
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditClienteComponent;
