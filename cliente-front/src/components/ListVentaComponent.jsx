// src/assets/components/ListVentaComponent.jsx
import React, { useEffect, useMemo, useState } from "react";
import { listVentas, eliminarVenta } from "../Service/VentaService";
import { listClientes } from "../Service/ClienteService";
import { Link, useNavigate } from "react-router-dom";
import { Trash2, SquarePen, ReceiptText } from 'lucide-react';

const ListVentaComponent = () => {
  const [ventas, setVentas] = useState([]);
  const [clientesMap, setClientesMap] = useState({}); // { idCliente: "Nombre Cliente" }
  const [error, setError] = useState("");

  // 🔎 filtros de fecha
  const [dateFrom, setDateFrom] = useState(""); // YYYY-MM-DD
  const [dateTo, setDateTo] = useState("");     // YYYY-MM-DD

  const navigate = useNavigate();

  useEffect(() => {
    cargarDatos();
  }, []);

  async function cargarDatos() {
    setError("");
    try {
      // 1. Traer ventas
      const resVentas = await listVentas();
      const rowsVentas = Array.isArray(resVentas.data)
        ? resVentas.data
        : resVentas.data?.content ?? [];
      setVentas(rowsVentas || []);

      // 2. Traer clientes
      const resClientes = await listClientes();
      const listaClientes = Array.isArray(resClientes.data)
        ? resClientes.data
        : resClientes.data?.content ?? [];

      // 3. Construir mapa id -> nombre
      const map = {};
      listaClientes.forEach((c) => {
        const id = c.id ?? c.idCliente ?? c.clienteId;
        const nombre = c.nombre ?? c.nombreCliente ?? `Cliente ${id ?? ""}`;
        if (id != null) map[id] = nombre;
      });
      setClientesMap(map);
    } catch (e) {
      console.error("Error cargando ventas/clientes:", e);
      setError("No se pudieron cargar las ventas");
    }
  }

  const editarVenta = (id) => {
    if (id == null) return;
    navigate(`/venta/editar/${id}`);
  };

  function eliminar(id) {
    if (id == null) return;
    const ok = confirm("¿Seguro que deseas eliminar esta venta?");
    if (!ok) return;
    eliminarVenta(id)
      .then(() => cargarDatos())
      .catch(() => setError("No se pudo eliminar la venta"));
  }

  // Helpers
  const getId = (v) => v?.id ?? v?.idVenta;
  const getFecha = (v) => v?.fecha ?? v?.fechaVenta ?? ""; // se espera YYYY-MM-DD
  const getClienteNombre = (v) => {
    const idCli = v?.idCliente ?? v?.clienteId;
    if (idCli == null) return "—";
    return clientesMap[idCli] ?? `Cliente ${idCli}`;
  };
  const getTotal = (v) =>
    typeof v?.total === "number" ? v.total.toFixed(2) : v?.total ?? "—";

  // ===== Filtrar por fechas (inclusive) =====
  const ventasFiltradas = useMemo(() => {
    if (!dateFrom && !dateTo) return ventas;

    // Corrige rango invertido si el usuario pone "Hasta" menor que "Desde"
    let from = dateFrom;
    let to = dateTo;
    if (from && to && from > to) [from, to] = [to, from];

    return ventas.filter((v) => {
      const f = getFecha(v) || ""; // YYYY-MM-DD recomendado
      const okFrom = from ? f >= from : true;
      const okTo = to ? f <= to : true;
      return okFrom && okTo;
    });
  }, [ventas, dateFrom, dateTo]);

  const clearDates = () => {
    setDateFrom("");
    setDateTo("");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-r from-pink-200 to-pink-200 p-6">
      <div className="bg-white rounded-2xl shadow-2xl p-4 w-full max-w-6xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-3xl font-bold text-pink-600">Lista de Ventas</h2>
          <Link
            to="/venta/nueva"
            className="bg-pink-600 text-white px-4 py-2 rounded-lg hover:bg-pink-700 transition-colors duration-200"
          >
            + Nueva Venta
          </Link>
        </div>

        {/* 🔎 Filtros de fecha */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Desde</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-pink-400 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Hasta</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-pink-400 outline-none"
            />
          </div>

          <div className="md:col-span-3 flex items-end justify-between">
            <span className="text-sm text-gray-600">
              {ventasFiltradas.length} resultado(s){dateFrom || dateTo ? " (filtrado)" : ""}
            </span>
            {(dateFrom || dateTo) && (
              <button
                type="button"
                onClick={clearDates}
                className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-800 px-3 py-1.5 rounded-lg transition"
              >
                Limpiar fechas
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">{error}</div>
        )}

        <div className="overflow-x-auto rounded-xl shadow-md">
          <table className="min-w-full bg-white rounded-xl overflow-hidden">
            <thead className="bg-pink-600 text-white">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold">ID</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Fecha</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Cliente</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Total</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Opciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-pink-100">
              {ventasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-6 text-center text-sm text-gray-500">
                    {dateFrom || dateTo ? "Sin resultados para el rango seleccionado" : "Sin registros"}
                  </td>
                </tr>
              ) : (
                ventasFiltradas.map((v) => {
                  const id = getId(v);
                  return (
                    <tr key={id} className="hover:bg-pink-50 transition-colors duration-200">
                      <td className="px-6 py-4 text-sm text-gray-700">{id}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{getFecha(v)}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{getClienteNombre(v)}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{getTotal(v)}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            className="bg-pink-200 hover:bg-pink-300 text-white p-4 font-semibold py-2 rounded-lg shadow-md transition"
                            onClick={() => editarVenta(id)}
                            title="Editar"
                          >
                            <SquarePen className="text-pink-800" />
                          </button>
                          <button
                            className="bg-pink-200 hover:bg-pink-300 text-white font-semibold px-4 py-2 rounded-lg shadow-md transition"
                            onClick={() => eliminar(id)}
                            title="Eliminar"
                          >
                            <Trash2 className="text-pink-800" />
                          </button>
                          <button
                            className="bg-pink-200 hover:bg-pink-300 text-white p-4 font-semibold py-2 rounded-lg shadow-md transition"
                            onClick={() =>
                              window.open(`/venta/ticket/${id}`, "_blank", "noopener,noreferrer")
                            }
                            title="Ticket"
                          >
                            <ReceiptText className="text-pink-800" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ListVentaComponent;
