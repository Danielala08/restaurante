import React, { useEffect, useState } from "react";
import { getTipo, updateTipo } from "../Service/TipoService";
import { useParams, useNavigate, Link } from "react-router-dom";

const EditTipoProductoComponent = () => {
  const { id } = useParams();            // viene de /tipo/editar/:id
  const navigate = useNavigate();

  const [form, setForm] = useState({
    tipo: "",
    descripcion: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // helpers tolerantes por si tu backend manda `tipo`, `nombre`, etc.
  const getNombreTipo = (t) => t?.tipo ?? t?.nombre ?? "";
  const getDescripcionTipo = (t) => t?.descripcion ?? "";

  // Cargar datos iniciales
  useEffect(() => {
    setLoading(true);
    setError("");

    getTipo(id)
      .then((res) => {
        const data = res.data || {};
        setForm({
          tipo: getNombreTipo(data),
          descripcion: getDescripcionTipo(data),
        });
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error cargando tipo:", err);
        setError("No se pudo cargar el tipo de producto.");
        setLoading(false);
      });
  }, [id]);

  // onChange de inputs
  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  // Validación mínima
  const validar = () => {
    if (!form.tipo.trim()) {
      return "El campo 'Tipo' es obligatorio.";
    }
    return "";
  };

  // Guardar cambios
  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const msg = validar();
    if (msg) {
      setError(msg);
      return;
    }

    const payload = {
      tipo: form.tipo.trim(),
      descripcion: form.descripcion.trim(),
    };

    try {
      setSaving(true);
      await updateTipo(id, payload);
      alert("Tipo actualizado con éxito ✅");
      navigate("/tipos"); // <-- ajusta si tu ruta de lista es distinta
    } catch (err) {
      console.error("Error al actualizar tipo:", err);
      const msgBack =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "No se pudo actualizar el tipo de producto ❌";
      setError(msgBack);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-pink-200 via-pink-300 to-pink-400">
        <div className="text-pink-800 font-semibold text-lg">
          Cargando tipo...
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-pink-200 via-pink-300 to-pink-400">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <h2 className="text-3xl font-bold text-pink-700">
            Editar Tipo de Producto
          </h2>

          <Link
            to="/tipos"
            className="text-pink-600 text-sm font-medium hover:underline"
          >
            ← Volver
          </Link>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-100 text-red-700 border border-red-400 px-3 py-2 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={onSubmit} className="space-y-5">
          {/* Campo Tipo */}
          <div>
            <label
              htmlFor="tipo"
              className="block text-sm font-semibold text-gray-700 mb-1"
            >
              Tipo *
            </label>
            <input
              type="text"
              id="tipo"
              name="tipo"
              value={form.tipo}
              onChange={onChange}
              required
              minLength={2}
              maxLength={80}
              className="w-full rounded-xl border border-gray-300 px-3 py-2 shadow-sm focus:border-pink-500 focus:ring focus:ring-pink-200"
              placeholder="Ej. Bebidas, Postres, Tacos..."
            />
          </div>

          {/* Campo Descripción */}
          <div>
            <label
              htmlFor="descripcion"
              className="block text-sm font-semibold text-gray-700 mb-1"
            >
              Descripción
            </label>
            <textarea
              id="descripcion"
              name="descripcion"
              rows={3}
              value={form.descripcion}
              onChange={onChange}
              className="w-full rounded-xl border border-gray-300 px-3 py-2 shadow-sm focus:border-pink-500 focus:ring focus:ring-pink-200"
              placeholder="Descripción breve de este tipo..."
            />
          </div>

          {/* Botones */}
          <div className="flex flex-col gap-3 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-pink-600 text-white font-semibold py-3 rounded-xl shadow-lg hover:bg-pink-700 hover:shadow-xl transition-all duration-300 disabled:opacity-60"
            >
              {saving ? "Guardando..." : "Guardar Cambios"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/tipos")}
              className="w-full bg-gray-100 text-gray-800 font-semibold py-3 rounded-xl shadow hover:bg-gray-200 transition-all duration-300"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditTipoProductoComponent;
