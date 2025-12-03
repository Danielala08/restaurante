import React, { useEffect, useState } from "react";
import { getMesaById, actualizarMesa } from "../Service/MesaService";
import { useNavigate, useParams, Link } from "react-router-dom";

const EditMesaComponent = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    numero: "",
    capacidad: "",
    ubicacion: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Cargar mesa
  useEffect(() => {
    setError("");
    setLoading(true);
    getMesaById(id)
      .then((res) => {
        const m = res.data ?? {};
        setForm({
          numero: m.numero ?? "",
          capacidad: m.capacidad ?? "",
          ubicacion: m.ubicacion ?? "",
        });
      })
      .catch((err) => {
        console.error("GET /api/mesas/{id} ERROR:", err?.response?.status, err?.response?.data);
        const msg =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          `No se pudo cargar la mesa #${id}`;
        setError(msg);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.numero.trim()) return setError("El número de mesa es obligatorio.");
    const cap = Number(form.capacidad);
    if (!Number.isFinite(cap) || cap <= 0) return setError("La capacidad debe ser un número mayor a 0.");

    const payload = {
      numero: form.numero.trim(),
      capacidad: cap,
      ubicacion: form.ubicacion?.trim() || null,
    };

    try {
      setSaving(true);
      await actualizarMesa(id, payload);
      navigate("/mesa"); // vuelve a la lista
    } catch (err) {
      console.error("PUT /api/mesas/{id} ERROR:", {
        status: err?.response?.status,
        data: err?.response?.data,
      });
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        (err?.response?.status === 409
          ? "Ya existe una mesa con ese número."
          : "No se pudo actualizar la mesa.");
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-pink-200 to-pink-500 p-6">
        <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-3xl text-center">
          Cargando…
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-pink-200 to-pink-500 p-6">
      <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-3xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold text-pink-600">Editar Mesa #{id}</h2>
          <Link
            to="/mesa"
            className="bg-pink-100 hover:bg-pink-200 text-pink-800 px-4 py-2 rounded-lg transition"
          >
            ← Volver
          </Link>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">{error}</div>
        )}

        <form onSubmit={onSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Número de mesa *
            </label>
            <input
              type="text"
              name="numero"
              value={form.numero}
              onChange={onChange}
              className="w-full rounded-xl border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-300"
              placeholder="Ej. M-01"
            />
            <p className="text-xs text-gray-500 mt-1">
              Debe ser único (restricción <em>uq_mesa_numero</em>).
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Capacidad *
            </label>
            <input
              type="number"
              min="1"
              step="1"
              name="capacidad"
              value={form.capacidad}
              onChange={onChange}
              className="w-full rounded-xl border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-300"
              placeholder="Ej. 4"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ubicación (opcional)
            </label>
            <input
              type="text"
              name="ubicacion"
              value={form.ubicacion ?? ""}
              onChange={onChange}
              className="w-full rounded-xl border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-300"
              placeholder="Terraza, interior, ventana…"
            />
          </div>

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
              onClick={() => navigate("/mesa")}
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

export default EditMesaComponent;
