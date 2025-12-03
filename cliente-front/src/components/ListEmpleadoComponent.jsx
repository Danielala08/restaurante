// src/assets/components/ListEmpleadoComponent.jsx
import React, { useEffect, useMemo, useState } from "react";
import { listEmpleados, eliminarEmpleado } from "../Service/EmpleadoService";
import { Link, useNavigate } from "react-router-dom";
import { Trash2, SquarePen, Search } from "lucide-react";

const ListEmpleadoComponent = () => {
  const [empleados, setEmpleados] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // 🔎 filtros UI
  const [q, setQ] = useState("");             // búsqueda por nombre
  const [puesto, setPuesto] = useState("");   // filtro por puesto

  const navigate = useNavigate();

  useEffect(() => { getAll(); }, []);

  function getAll() {
    setError(""); setLoading(true);
    listEmpleados()
      .then((res) => {
        const rows = Array.isArray(res.data) ? res.data : (res.data?.content ?? []);
        setEmpleados(rows || []);
      })
      .catch((err) => {
        console.error("GET /api/empleados ERROR:", err?.response?.status, err?.response?.data);
        const msg = err?.response?.data?.message || err?.response?.data?.error || "No se pudo cargar la lista de empleados";
        setError(msg);
      })
      .finally(() => setLoading(false));
  }

  const editar = (id) => navigate(`/empleado/editar/${id}`);

  const eliminar = (id) => {
    setError("");
    eliminarEmpleado(id)
      .then(() => getAll())
      .catch((err) => {
        console.error("DELETE /api/empleados/{id} ERROR:", err?.response?.status, err?.response?.data);
        const msg = err?.response?.data?.message || err?.response?.data?.error || "No se pudo eliminar el empleado";
        setError(msg);
      });
  };

  const getId = (e) => e?.id ?? e?.empleadoId ?? e?.idEmpleado;
  const getNombre = (e) => e?.nombre ?? "—";
  const getPuestoTxt = (e) => String(e?.puesto?.nombre ?? e?.puesto ?? "—");

  // ===== helpers de filtro =====
  const norm = (s) =>
    String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();

  const empleadosFiltrados = useMemo(() => {
    const nq = norm(q);
    const np = norm(puesto); // "mesero" / "cocinero" / "cajero" o ""
    return empleados.filter((e) => {
      const matchNombre = nq ? norm(getNombre(e)).includes(nq) : true;
      const matchPuesto = np ? norm(getPuestoTxt(e)) === np : true;
      return matchNombre && matchPuesto;
    });
  }, [empleados, q, puesto]);

  // opciones de puesto (estáticas, como pediste)
  const opcionesPuesto = ["Mesero", "Cocinero", "Cajero","Supervisor","Administrador"];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-r from-pink-200 to-pink-500 p-6">
      <div className="bg-white rounded-2xl shadow-2xl p-4 w-full max-w-5xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-pink-600">Empleados</h2>
          <Link
            to="/empleado/nuevo"
            className="bg-pink-600 text-white px-4 py-2 rounded-lg hover:bg-pink-700 transition-colors duration-200"
          >
            + Nuevo Empleado
          </Link>
        </div>

        {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">{error}</div>}

        {/* ===== Buscador y filtro ===== */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          {/* Buscar por nombre */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Buscar por nombre</label>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-pink-500" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Escribe el nombre…"
                className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 focus:ring-2 focus:ring-pink-400 outline-none"
              />
            </div>
          </div>

          {/* Filtro por puesto */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Puesto</label>
            <select
              value={puesto}
              onChange={(e) => setPuesto(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:ring-2 focus:ring-pink-400 outline-none"
            >
              <option value="">— Todos —</option>
              {opcionesPuesto.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl shadow-md">
          <table className="min-w-full bg-white rounded-xl overflow-hidden">
            <thead className="bg-pink-600 text-white">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold">ID</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Nombre</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Puesto</th>
                <th className="px-3 py-3 text-left text-sm font-semibold">Opciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-pink-100">
              {loading ? (
                <tr><td colSpan={4} className="px-6 py-6 text-center text-sm text-gray-500">Cargando…</td></tr>
              ) : empleadosFiltrados.length === 0 ? (
                <tr><td colSpan={4} className="px-6 py-6 text-center text-sm text-gray-500">Sin resultados</td></tr>
              ) : (
                empleadosFiltrados.map((e) => (
                  <tr key={getId(e)} className="hover:bg-pink-50 transition-colors duration-200">
                    <td className="px-6 py-4 text-sm text-gray-700">{getId(e)}</td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-800">{getNombre(e)}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{getPuestoTxt(e)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          className="bg-pink-200 hover:bg-pink-300 text-white p-4 font-semibold py-2 rounded-lg shadow-md transition"
                          onClick={() => editar(getId(e))}
                          title="Editar"
                        >
                          <SquarePen className="text-pink-800" />
                        </button>
                        <button
                          className="bg-pink-200 hover:bg-pink-300 text-white font-semibold px-4 py-2 rounded-lg shadow-md transition"
                          onClick={() => eliminar(getId(e))}
                          title="Eliminar"
                        >
                          <Trash2 className="text-pink-800" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ListEmpleadoComponent;
