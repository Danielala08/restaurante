// src/components/EditVentaComponent.jsx

import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { getVentaById } from "../Service/VentaService";
import { getCliente } from "../Service/ClienteService";
import { listReservasByCliente } from "../Service/ReservaService";
import { listEmpleados } from "../Service/EmpleadoService"; // 👈 para nombre del empleado

export const EditVentaComponent = () => {
  const { id } = useParams(); // /venta/editar/:id
  const navigate = useNavigate();

  // control
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // datos venta
  const [folio, setFolio] = useState("");
  const [fecha, setFecha] = useState("");
  const [total, setTotal] = useState(0);
  const [idCliente, setIdCliente] = useState("");
  const [clienteNombre, setClienteNombre] = useState("");
  const [detalles, setDetalles] = useState([]);

  // empleados (para mostrar nombre del empleado de la reserva)
  const [empleados, setEmpleados] = useState([]);

  // info de reserva (solo lectura)
  const [reservaInfo, setReservaInfo] = useState(null);
  const [loadingReserva, setLoadingReserva] = useState(false);

  // ===== Helper: obtener nombre del empleado por id =====
  const getEmpleadoNombreById = (empleadoId) => {
    if (!empleadoId) return null;
    const emp = empleados.find(
      (e) => String(e.id) === String(empleadoId)
    );
    return emp ? emp.nombre : null;
  };

  // ===== CARGAR VENTA Y CLIENTE =====
  useEffect(() => {
    let mounted = true;

    const loadVenta = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await getVentaById(id);
        const v = res?.data ?? {};

        const cid = v.idCliente ?? v.clienteId ?? "";

        if (!mounted) return;

        setFolio(v.folio ?? "");
        setFecha(v.fecha ?? "");
        setTotal(Number(v.total ?? 0));
        setIdCliente(cid);
        setDetalles(Array.isArray(v.detalles) ? v.detalles : []);

        if (cid) {
          try {
            const rCli = await getCliente(cid);
            if (!mounted) return;
            const c = rCli?.data ?? {};
            const nombre =
              c.nombre ??
              c.nombreCliente ??
              `Cliente #${cid}`;
            setClienteNombre(nombre);
          } catch {
            if (!mounted) return;
            setClienteNombre(`Cliente #${cid}`);
          }
        } else {
          setClienteNombre("Cliente no disponible");
        }
      } catch (err) {
        console.error("Error cargando venta:", err?.response || err);
        if (mounted) {
          setError("No se pudo cargar la venta.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadVenta();
    return () => {
      mounted = false;
    };
  }, [id]);

  // ===== CARGAR EMPLEADOS (para mostrar nombres) =====
  useEffect(() => {
    let mounted = true;
    const loadEmpleados = async () => {
      try {
        const res = await listEmpleados();
        const rows = Array.isArray(res.data)
          ? res.data
          : res.data?.content ?? [];
        if (mounted) setEmpleados(rows || []);
      } catch (err) {
        console.error("Error cargando empleados:", err?.response || err);
      }
    };
    loadEmpleados();
    return () => {
      mounted = false;
    };
  }, []);

  // ===== BUSCAR RESERVA SOLO EN FRONT (cliente + fecha + estado "confirmada") =====
  useEffect(() => {
    if (!idCliente || !fecha) {
      setReservaInfo(null);
      return;
    }

    let mounted = true;

    const loadReserva = async () => {
      setLoadingReserva(true);
      try {
        const resp = await listReservasByCliente(idCliente);
        const rs = Array.isArray(resp.data)
          ? resp.data
          : resp.data?.content ?? [];

        const targetDate = (fecha || "").substring(0, 10);

        // Solo reservas de la misma fecha y estado "confirmada" (en minúsculas)
        const confirmadasMismaFecha = (rs || []).filter((r) => {
          const f = (r.fecha || "").substring(0, 10);
          const estado = String(r.estado || "").toLowerCase();
          return f === targetDate && estado === "confirmada";
        });

        if (!mounted) return;

        if (!confirmadasMismaFecha.length) {
          setReservaInfo(null);
        } else {
          // Tomamos la primera confirmada
          const chosen = confirmadasMismaFecha[0];

          const empleadoNombre = getEmpleadoNombreById(chosen.empleadoId);

          const info = {
            id: chosen.id,
            fecha: chosen.fecha,
            hora: chosen.hora,
            estado: chosen.estado,
            mesaNumero: chosen.mesaNumero ?? chosen.mesaId ?? "—",
            mesaCapacidad:
              chosen.mesaCapacidad ?? chosen.capacidad ?? "—",
            mesaUbicacion:
              chosen.mesaUbicacion ?? chosen.ubicacion ?? "—",
            empleadoId: chosen.empleadoId ?? null,
            empleadoNombre: empleadoNombre ?? null,
          };

          setReservaInfo(info);
        }
      } catch (err) {
        console.error(
          "Error cargando reservas del cliente:",
          err?.response || err
        );
        if (mounted) setReservaInfo(null);
      } finally {
        if (mounted) setLoadingReserva(false);
      }
    };

    loadReserva();
    return () => {
      mounted = false;
    };
  }, [idCliente, fecha, empleados]); // 👈 cuando ya tengamos empleados, se recalcula y pone el nombre

  const totalCalculado = detalles.reduce(
    (acc, d) => acc + (Number(d.subtotal) || 0),
    0
  );

  // ===== PANTALLA CARGANDO =====
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-pink-200 to-pink-200 p-6">
        <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-xl text-center text-pink-700 font-semibold">
          Cargando venta...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-pink-200 to-pink-200 p-6">
      <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-5xl">
        {/* HEADER */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold text-pink-600">
              Detalle de Venta #{id}
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Vista de solo lectura. Las ventas ya no se pueden editar.
            </p>
          </div>

          <Link
            to="/venta"
            className="bg-pink-100 hover:bg-pink-200 text-pink-800 px-4 py-2 rounded-lg transition"
          >
            ← Volver
          </Link>
        </div>

        {/* ERROR */}
        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {/* ===== DATOS GENERALES ===== */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {/* Cliente */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cliente
            </label>
            <input
              type="text"
              disabled
              value={
                clienteNombre
                  ? `${clienteNombre} (ID: ${idCliente || "?"})`
                  : idCliente
                  ? `Cliente #${idCliente}`
                  : "Cliente no disponible"
              }
              className="w-full bg-gray-100 rounded-xl border border-gray-200 px-4 py-2 text-gray-700"
            />
          </div>

          {/* Folio */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Folio
            </label>
            <input
              type="text"
              disabled
              value={folio}
              className="w-full bg-gray-100 rounded-xl border border-gray-200 px-4 py-2 text-gray-700"
            />
          </div>

          {/* Fecha */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fecha
            </label>
            <input
              type="date"
              disabled
              value={fecha || ""}
              className="w-full bg-gray-100 rounded-xl border border-gray-200 px-4 py-2 text-gray-700"
            />
          </div>

          {/* Total */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Total registrado
            </label>
            <input
              type="text"
              disabled
              value={`$ ${Number(total || 0).toFixed(2)}`}
              className="w-full bg-gray-100 rounded-xl border border-gray-200 px-4 py-2 text-gray-700"
            />
          </div>

          
        </section>

        {/* ===== DATOS DE RESERVA ===== */}
        <section className="mb-8">
          <h3 className="text-lg font-semibold text-pink-700 mb-2">
            Información de reservación
          </h3>

          {loadingReserva && (
            <p className="text-sm text-gray-600">
              Buscando reservaciones confirmadas de este cliente para esa fecha...
            </p>
          )}

          {!loadingReserva && !reservaInfo && (
            <p className="text-sm text-gray-600">
              Esta venta no está asociada a ninguna reservación
            </p>
          )}

          {!loadingReserva && reservaInfo && (
            <div className="bg-pink-50 border border-pink-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-700 shadow-inner">
              {/* Mesa */}
              <div className="bg-white rounded-xl border border-pink-200 p-3 shadow-sm">
                <p className="text-gray-500 font-semibold text-xs uppercase">
                  Mesa
                </p>
                <p className="text-pink-700 font-bold">
                  {reservaInfo.mesaNumero
                    ? `#${reservaInfo.mesaNumero}`
                    : "—"}
                </p>
             
              </div>

              {/* Fecha / Hora */}
              <div className="bg-white rounded-xl border border-pink-200 p-3 shadow-sm">
                <p className="text-gray-500 font-semibold text-xs uppercase">
                  Fecha / Hora
                </p>
                <p>
                  {reservaInfo.fecha} — {reservaInfo.hora}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Estado: <strong>{reservaInfo.estado}</strong>
                </p>
              </div>

              {/* Empleado */}
              <div className="bg-white rounded-xl border border-pink-200 p-3 shadow-sm">
                <p className="text-gray-500 font-semibold text-xs uppercase">
                  Empleado
                </p>
                <p className="text-pink-700 font-bold">
                  {reservaInfo.empleadoNombre
                    ? reservaInfo.empleadoNombre
                    : reservaInfo.empleadoId
                    ? `Empleado #${reservaInfo.empleadoId}`
                    : "—"}
                </p>
                {reservaInfo.empleadoId && (
                  <p className="text-xs text-gray-500 mt-1">
                    ID: {reservaInfo.empleadoId}
                  </p>
                )}
              </div>
            </div>
          )}
        </section>

        {/* ===== DETALLES DE PRODUCTOS ===== */}
        <section className="overflow-x-auto rounded-xl shadow-md mb-6">
          <h3 className="text-lg font-semibold text-pink-700 mb-3">
            Productos vendidos
          </h3>

          <table className="min-w-full bg-white rounded-xl overflow-hidden">
            <thead className="bg-pink-600 text-white">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold">
                  Producto
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold">
                  Cantidad
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold">
                  Subtotal
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-pink-100">
              {!detalles || detalles.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="px-6 py-6 text-center text-sm text-gray-500"
                  >
                    Esta venta no tiene productos registrados.
                  </td>
                </tr>
              ) : (
                detalles.map((d, idx) => (
                  <tr key={idx}>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {d.nombre ?? `Prod ${d.idProducto ?? "?"}`}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {d.cantidad}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      ${Number(d.subtotal || 0).toFixed(2)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>

            {detalles && detalles.length > 0 && (
              <tfoot>
                <tr>
                  <td
                    colSpan={2}
                    className="px-6 py-4 text-right text-sm font-semibold"
                  >
                    Total calculado:
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold">
                    ${Number(totalCalculado || 0).toFixed(2)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>

          <p className="text-[11px] text-gray-500 mt-2">
            Vista solo de lectura. No se pueden modificar productos ni totales.
          </p>
        </section>

        {/* BOTÓN VOLVER */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => navigate("/venta")}
            className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-5 py-2 rounded-xl transition"
          >
            Volver
          </button>
        </div>
      </div>
    </div>
  );
};
