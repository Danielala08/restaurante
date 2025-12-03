import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createTipo } from "../Service/TipoService";

const TipoProductoComponent = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({ tipo: "", descripcion: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.tipo.trim()) {
      setError("El campo 'Tipo' es obligatorio.");
      return;
    }

    const payload = {
      tipo: form.tipo.trim(),
      descripcion: form.descripcion.trim(),
    };

    try {
      setSaving(true);
      await createTipo(payload);
      alert("Tipo de producto guardado con éxito ✅");
      navigate("/tipos");
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "No se pudo guardar el tipo de producto ❌";
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-pink-200 via-pink-300 to-pink-400">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        {/* Título */}
        <h2 className="text-3xl font-bold text-center text-pink-700 mb-6">
          Registrar Tipo de Producto
        </h2>

        {/* Error */}
        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 border border-red-300 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Formulario */}
        <form onSubmit={onSubmit} className="space-y-5">
          {/* Campo: Tipo */}
          <div>
            <label
              htmlFor="tipo"
              className="block text-sm font-semibold text-gray-700 mb-1"
            >
              Tipo 
            </label>
            <input
              id="tipo"
              name="tipo"
              value={form.tipo}
              onChange={onChange}
              required
              minLength={2}
              maxLength={80}
              placeholder="Ej. Postres"
              className="w-full rounded-xl border border-gray-300 px-3 py-2 shadow-sm focus:border-pink-500 focus:ring focus:ring-pink-200"
            />
          </div>

          {/* Campo: Descripción */}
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
              value={form.descripcion}
              onChange={onChange}
              rows="3"
              placeholder="Descripción breve del tipo de producto..."
              className="w-full rounded-xl border border-gray-300 px-3 py-2 shadow-sm focus:border-pink-500 focus:ring focus:ring-pink-200"
            />
          </div>

          {/* Botones */}
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={saving}
              className={`flex-1 text-white font-semibold py-3 rounded-xl shadow-lg transition-all duration-300 ${
                saving
                  ? "bg-pink-300 cursor-not-allowed"
                  : "bg-pink-600 hover:bg-pink-700 hover:shadow-xl"
              }`}
            >
              {saving ? "Guardando..." : "Guardar"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/tipos")}
              className="flex-1 bg-gray-100 text-gray-800 font-semibold py-3 rounded-xl shadow hover:bg-gray-200 transition-all duration-300"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TipoProductoComponent;
