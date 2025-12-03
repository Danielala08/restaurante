// src/assets/components/ListReservaComponent.jsx
import React, { useEffect, useMemo, useState } from "react";
import { listReservas, eliminarReserva } from "../Service/ReservaService";
import { listClientes } from "../Service/ClienteService";
import { listEmpleados } from "../Service/EmpleadoService";
import { Link, useNavigate } from "react-router-dom";
import { Trash2, SquarePen } from "lucide-react";
import { getCurrentUser } from "../Service/AuthService";

const ListReservaComponent = () => {
  const [reservas, setReservas] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // mapas id -> nombre para mostrar
  const [clienteById, setClienteById] = useState({});
  const [empleadoById, setEmpleadoById] = useState({});

  // cliente actual (cuando es CLIENTE)
  const [clienteIdActual, setClienteIdActual] = useState(null);

  // 🔎 filtro de UN SOLO día
  const [selectedDate, setSelectedDate] = useState(""); // YYYY-MM-DD

  const navigate = useNavigate();

  // ===== Usuario logueado / rol (mismo criterio que header) =====
  const [user] = useState(() => getCurrentUser());

  const mainRole = user
    ? user.role ||
      (Array.isArray(user.roles) ? user.roles[0] : user.roles) ||
      "SIN ROL"
    : null;

  const esCliente =
    typeof mainRole === "string" &&
    mainRole.toUpperCase().includes("CLIENTE");

  const userId = user?.id ?? null; // idusuario en micro de seguridad

  // ✅ helper HOY en formato local YYYY-MM-DD (sin UTC)
  const getTodayStr = () => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  useEffect(() => {
    setSelectedDate(getTodayStr()); // ✅ por defecto HOY
    loadTodo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadTodo() {
    setError("");
    setLoading(true);

    try {
      const results = await Promise.allSettled([
        listReservas(),
        listClientes(),
        listEmpleados(),
      ]);

      const resReservas = results[0];
      const resClientes = results[1];
      const resEmpleados = results[2];

      // ===== reservas (OBLIGATORIO) =====
      if (resReservas.status !== "fulfilled") {
        throw resReservas.reason;
      }

      const rows = Array.isArray(resReservas.value.data)
        ? resReservas.value.data
        : resReservas.value.data?.content ?? [];

      // ordena: primero "pendiente", luego por fecha asc
      const sorted = [...(rows || [])].sort((a, b) => {
        const ea = (a?.estado || "").toLowerCase();
        const eb = (b?.estado || "").toLowerCase();
        if (ea === "pendiente" && eb !== "pendiente") return -1;
        if (ea !== "pendiente" && eb === "pendiente") return 1;
        return (a?.fecha || "").localeCompare(b?.fecha || "");
      });

      setReservas(sorted);

      // ===== clientes (OPCIONAL) =====
      if (resClientes.status === "fulfilled") {
        const clientesArr = Array.isArray(resClientes.value.data)
          ? resClientes.value.data
          : resClientes.value.data?.content ?? [];

        const cliMap = {};
        let clienteIdDelUsuario = null;

        clientesArr.forEach((c) => {
          const id = c.id ?? c.idCliente ?? c.clienteId;
          const nombre = c.nombre ?? c.nombreCliente ?? `Cliente #${id ?? "?"}`;
          if (id != null) cliMap[id] = nombre;

          // 👇 si soy CLIENTE, detecto cuál cliente corresponde a mi usuario
          if (esCliente && userId != null) {
            const idUsuario =
              c.idUsuario ?? c.idusuario ?? c.usuarioId ?? null;
            if (idUsuario != null && Number(idUsuario) === Number(userId)) {
              clienteIdDelUsuario = id;
            }
          }
        });

        setClienteById(cliMap);
        if (clienteIdDelUsuario != null) {
          setClienteIdActual(clienteIdDelUsuario);
        } else if (esCliente) {
          // si no se encontró, cliente no tiene reservas asociadas aún
          setClienteIdActual(-1);
        }
      } else {
        console.warn(
          "No se pudieron cargar clientes (se mostrará Cliente #id)."
        );
        setClienteById({});
      }

      // ===== empleados (OPCIONAL) =====
      if (resEmpleados.status === "fulfilled") {
        const empleadosArr = Array.isArray(resEmpleados.value.data)
          ? resEmpleados.value.data
          : resEmpleados.value.data?.content ?? [];

        const empMap = {};
        empleadosArr.forEach((e) => {
          const id = e.id;
          const nombre = e.nombre ?? `Empleado #${id ?? "?"}`;
          if (id != null) empMap[id] = nombre;
        });
        setEmpleadoById(empMap);
      } else {
        console.warn(
          "No se pudieron cargar empleados (se mostrará Empleado #id)."
        );
        setEmpleadoById({});
      }
    } catch (err) {
      console.error(
        "Error cargando datos reservas/clientes/empleados:",
        err?.response?.status,
        err?.response?.data
      );
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "No se pudo cargar la lista de reservaciones";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  const editar = (id) => {
    // el cliente no edita, solo el personal
    if (esCliente) return;
    navigate(`/reserva/editar/${id}`);
  };

  const eliminar = (id) => {
    // ✅ cliente SÍ puede eliminar sus reservas
    setError("");
    eliminarReserva(id)
      .then(() => loadTodo())
      .catch((err) => {
        console.error(
          "DELETE /api/reservas/{id} ERROR:",
          err?.response?.status,
          err?.response?.data
        );
        const msg =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          "No se pudo eliminar la reservación";
        setError(msg);
      });
  };

  // helpers display seguros
  const getId = (r) => r?.id;
  const getFecha = (r) => r?.fecha ?? "—"; // esperado YYYY-MM-DD o ISO
  const getFechaDia = (r) => (getFecha(r) || "").substring(0, 10);
  const getHora = (r) => r?.hora ?? "—";
  const getMesa = (r) => r?.mesa?.numero ?? r?.mesaNumero ?? "—";
  const getEstado = (r) => r?.estado ?? "—";

  const getClienteNombre = (r) => {
    const cid = r?.clienteId;
    if (cid == null) return "—";
    return clienteById[cid] || `Cliente #${cid}`;
  };

  const getEmpleadoNombre = (r) => {
    const eid = r?.empleadoId ?? r?.meseroId;
    if (eid == null) return "—";
    return empleadoById[eid] || `Empleado #${eid}`;
  };

  // ===== Filtrado por día + por cliente (cuando es CLIENTE) =====
  const reservasFiltradas = useMemo(() => {
    let base = reservas;

    // si es CLIENTE, solo sus reservas
    if (esCliente && clienteIdActual != null) {
      base = base.filter((r) => {
        const cid = r?.clienteId ?? r?.idCliente ?? null;
        return cid != null && Number(cid) === Number(clienteIdActual);
      });
    }

    if (!selectedDate) return base;

    return base.filter((r) => getFechaDia(r) === selectedDate);
  }, [reservas, selectedDate, esCliente, clienteIdActual]);

  const clearDate = () => setSelectedDate("");

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-r from-pink-200 to-pink-500 p-6">
      <div className="bg-white rounded-2xl shadow-2xl p-4 w-full max-w-6xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-3xl font-bold text-pink-600">Reservaciones</h2>

          {/* Ahora TODOS pueden crear nueva (cliente y staff) */}
          <Link
            to="/reserva/nueva"
            className="bg-pink-600 text-white px-4 py-2 rounded-lg hover:bg-pink-700 transition-colors duration-200"
          >
            + Nueva Reservación
          </Link>
        </div>

        {/* 🔎 Filtro de UN SOLO día */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Día
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-pink-400 outline-none"
            />
          </div>

          {/* Info + limpiar */}
          <div className="md:col-span-4 flex items-end justify-between">
            <span className="text-sm text-gray-600">
              {reservasFiltradas.length} resultado(s)
              {selectedDate ? " (filtrado)" : ""}{" "}
              {esCliente && " — solo tus reservaciones"}
            </span>
            {selectedDate && (
              <button
                type="button"
                onClick={clearDate}
                className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-800 px-3 py-1.5 rounded-lg transition"
              >
                Limpiar fecha
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        <div className="overflow-x-auto rounded-xl shadow-md">
          <table className="min-w-full bg-white rounded-xl overflow-hidden">
            <thead className="bg-pink-600 text-white">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold">
                  ID
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold">
                  Fecha
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold">
                  Hora
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold">
                  Mesa
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold">
                  Cliente
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold">
                  Empleado
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold">
                  Estado
                </th>
                <th className="px-3 py-3 text-left text-sm font-semibold">
                  Opciones
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-pink-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-6 text-center text-sm text-gray-500"
                  >
                    Cargando…
                  </td>
                </tr>
              ) : reservasFiltradas.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-6 text-center text-sm text-gray-500"
                  >
                    {selectedDate
                      ? "Sin resultados para la fecha seleccionada"
                      : "Sin registros"}
                  </td>
                </tr>
              ) : (
                reservasFiltradas.map((r) => (
                  <tr
                    key={getId(r)}
                    className="hover:bg-pink-50 transition-colors duration-200"
                  >
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {getId(r)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {getFechaDia(r)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {getHora(r)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {getMesa(r)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {getClienteNombre(r)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {getEmpleadoNombre(r)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          (getEstado(r) || "").toLowerCase() === "pendiente"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-green-100 text-green-800"
                        }`}
                      >
                        {getEstado(r)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {/* Staff: editar + eliminar; Cliente: solo eliminar */}
                        {esCliente ? (
                          <button
                            className="bg-pink-200 hover:bg-pink-300 text-white font-semibold px-4 py-2 rounded-lg shadow-md transition"
                            onClick={() => eliminar(getId(r))}
                            title="Eliminar"
                          >
                            <Trash2 className="text-pink-800" />
                          </button>
                        ) : (
                          <>
                            <button
                              className="bg-pink-200 hover:bg-pink-300 text-white p-4 font-semibold py-2 rounded-lg shadow-md transition"
                              onClick={() => editar(getId(r))}
                              title="Editar / Confirmar"
                            >
                              <SquarePen className="text-pink-800" />
                            </button>
                            <button
                              className="bg-pink-200 hover:bg-pink-300 text-white font-semibold px-4 py-2 rounded-lg shadow-md transition"
                              onClick={() => eliminar(getId(r))}
                              title="Eliminar"
                            >
                              <Trash2 className="text-pink-800" />
                            </button>
                          </>
                        )}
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

export default ListReservaComponent;
