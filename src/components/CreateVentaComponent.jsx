// src/assets/components/CreateVentaComponent.jsx
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { crearVenta } from "../Service/VentaService";
import { listProductos } from "../Service/ProductoService";
import { listClientes } from "../Service/ClienteService";
import { listReservasByCliente } from "../Service/ReservaService";
import { listEmpleados } from "../Service/EmpleadoService";

const CreateVentaComponent = () => {
  const navigate = useNavigate();

  // ===== ENCABEZADO DE LA VENTA =====
  const [form, setForm] = useState({
    idCliente: "",
    fecha: "",
    folio: "",
  });

  // ===== CATÁLOGOS =====
  const [productos, setProductos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [meseros, setMeseros] = useState([]); // <- sólo los empleados con puesto "Mesero"

  // ===== RESERVAS DEL CLIENTE =====
  const [reservasCliente, setReservasCliente] = useState([]);
  const [reservaSeleccionadaId, setReservaSeleccionadaId] = useState("");
  const [reservaInfo, setReservaInfo] = useState(null);

  // ===== PRODUCTO A AGREGAR =====
  const [selProductoId, setSelProductoId] = useState("");
  const [cantidad, setCantidad] = useState(1);

  // ===== CARRITO =====
  // items: { idProducto, nombre, precio, cantidad, subtotal }
  const [items, setItems] = useState([]);

  // ===== UI STATE =====
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // ===== HELPERS =====
  const getProductoId = (p) => p?.id_producto ?? p?.id ?? p?.idProducto;
  const getProductoNombre = (p) => p?.nombre ?? p?.nombreProducto ?? "—";
  const getProductoPrecio = (p) =>
    typeof p?.precio === "number" ? p.precio : Number(p?.precio ?? 0);

  const getClienteId = (c) => c?.id ?? c?.idCliente ?? c?.clienteId;
  const getClienteNombre = (c) =>
    c?.nombre ?? c?.nombreCliente ?? `${getClienteId(c) ?? "—"}`;

  // dado un empleadoId, dame el nombre del mesero si lo tenemos en cache
  const getMeseroNombreById = (empleadoId) => {
    if (!empleadoId) return "—";
    const m = meseros.find(
      (emp) => String(emp.id) === String(empleadoId)
    );
    return m ? m.nombre : `Mesero ${empleadoId}`;
  };

  // 🔹 Helper: hoy en YYYY-MM-DD
  const getTodayStr = () => {
    const hoy = new Date();
    const yyyy = hoy.getFullYear();
    const mm = String(hoy.getMonth() + 1).padStart(2, "0");
    const dd = String(hoy.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  // ===== EFECTO INICIAL: fecha hoy + catálogos producto/cliente/meseros =====
  useEffect(() => {
    // setear fecha hoy
    const today = getTodayStr();
    setForm((f) => ({ ...f, fecha: today }));

    // cargar productos, clientes, empleados (para poder mostrar nombre del mesero)
    Promise.all([listProductos(), listClientes(), listEmpleados()])
      .then(([resP, resC, resE]) => {
        // productos
        const prows = Array.isArray(resP.data)
          ? resP.data
          : resP.data?.content ?? [];
        setProductos(prows || []);

        // clientes
        const crows = Array.isArray(resC.data)
          ? resC.data
          : resC.data?.content ?? [];
        setClientes(crows || []);

        // empleados -> filtrar sólo Mesero / mesero / MESERO etc.
        const eRows = Array.isArray(resE.data)
          ? resE.data
          : resE.data?.content ?? [];
        const soloMeseros = eRows.filter((emp) =>
          String(emp.puesto || "")
            .toLowerCase()
            .includes("mesero")
        );
        setMeseros(soloMeseros || []);
      })
      .catch(() => {
        setError("No se pudieron cargar productos / clientes / empleados");
      });
  }, []);

  // ===== CAMBIO DE CABECERA (cliente, folio, fecha) =====
  const onChangeHeader = async (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    // si cambia el cliente -> cargar reservas de ese cliente
    if (name === "idCliente") {
      setReservaSeleccionadaId("");
      setReservaInfo(null);
      setReservasCliente([]);

      if (value) {
        try {
          const resp = await listReservasByCliente(value);
          const rs = Array.isArray(resp.data)
            ? resp.data
            : resp.data?.content ?? [];

          // 🔹 Fecha de referencia: HOY
          const today = getTodayStr();

          // 🔹 Nos quedamos solo con las reservas del día de hoy
          const soloHoy = (rs || []).filter((r) => {
            const f = (r.fecha || "").substring(0, 10); // por si viene con hora
            return f === today;
          });

          setReservasCliente(soloHoy);
        } catch (err) {
          console.error("Error al cargar reservas del cliente", err);
          setReservasCliente([]);
        }
      }
    }
  };

  // ===== SELECCIONAR UNA RESERVA OPCIONAL =====
  const onSelectReserva = (e) => {
    const newId = e.target.value;
    setReservaSeleccionadaId(newId);

    if (!newId) {
      // "sin reserva"
      setReservaInfo(null);
      return;
    }

    const found = reservasCliente.find(
      (r) => String(r.id) === String(newId)
    );

    if (found) {
      // normalizamos información que queremos enseñar
      const info = {
        id: found.id,
        fecha: found.fecha,
        hora: found.hora,
        estado: found.estado,
        mesaNumero: found.mesaNumero ?? found.mesaId ?? "—",
        mesaCapacidad: found.mesaCapacidad ?? found.capacidad ?? "—",
        mesaUbicacion: found.mesaUbicacion ?? found.ubicacion ?? "—",
        empleadoId: found.empleadoId ?? "",
      };

      // Le agregamos el nombre del mesero usando nuestra lista en memoria
      info.meseroNombre = getMeseroNombreById(info.empleadoId);

      setReservaInfo(info);
    } else {
      setReservaInfo(null);
    }
  };

  // ===== AGREGAR PRODUCTO AL CARRITO =====
  const addItem = () => {
    setError("");

    if (!selProductoId) {
      setError("Selecciona un producto.");
      return;
    }

    const cant = Number(cantidad);
    if (!Number.isFinite(cant) || cant <= 0) {
      setError("Cantidad inválida.");
      return;
    }

    const p = productos.find(
      (x) => String(getProductoId(x)) === String(selProductoId)
    );
    if (!p) {
      setError("Producto no encontrado.");
      return;
    }

    const idProducto = getProductoId(p);
    const nombre = getProductoNombre(p);
    const precio = getProductoPrecio(p);

    const exists = items.find((it) => it.idProducto === idProducto);

    if (exists) {
      setItems(
        items.map((it) =>
          it.idProducto === idProducto
            ? {
                ...it,
                cantidad: it.cantidad + cant,
                subtotal: (it.cantidad + cant) * it.precio,
              }
            : it
        )
      );
    } else {
      setItems([
        ...items,
        {
          idProducto,
          nombre,
          precio,
          cantidad: cant,
          subtotal: cant * precio,
        },
      ]);
    }

    setCantidad(1);
  };

  // ===== QUITAR PRODUCTO DEL CARRITO =====
  const removeItem = (idProducto) => {
    setItems((prev) => prev.filter((it) => it.idProducto !== idProducto));
  };

  // ===== TOTAL =====
  const total = items.reduce((acc, it) => acc + it.subtotal, 0);

  // ===== GUARDAR VENTA =====
  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.idCliente || Number(form.idCliente) <= 0) {
      setError("Selecciona un cliente.");
      return;
    }
    if (!form.folio.trim()) {
      setError("El folio es obligatorio.");
      return;
    }
    if (!form.fecha) {
      setError("La fecha es obligatoria.");
      return;
    }
    if (items.length === 0) {
      setError("Agrega por lo menos un producto.");
      return;
    }

    // Lo que tu backend espera hoy:
    const payload = {
      idCliente: Number(form.idCliente),
      folio: form.folio.trim(),
      fecha: form.fecha,
      items: items.map((it) => ({
        idProducto: it.idProducto,
        cantidad: it.cantidad,
      })),
    };

    try {
      setSaving(true);
      await crearVenta(payload);
      navigate("/venta");
    } catch (err) {
      console.error("crearVenta ERROR:", {
        status: err?.response?.status,
        data: err?.response?.data,
      });
      setError("No se pudo guardar la venta con sus detalles.");
    } finally {
      setSaving(false);
    }
  };

  // ===== RENDER =====
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-pink-200 to-pink-200 p-6">
      <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-5xl">
        {/* HEADER / VOLVER */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold text-pink-600">Nueva Venta</h2>
          <Link
            to="/venta"
            className="bg-pink-100 hover:bg-pink-200 text-pink-800 px-4 py-2 rounded-lg transition"
          >
            ← Volver
          </Link>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-8">
          {/* ========== SECCIÓN DATOS DE VENTA ========== */}
          <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Cliente */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cliente{" "}
              </label>
              <select
                name="idCliente"
                value={form.idCliente}
                onChange={onChangeHeader}
                className="w-full rounded-xl border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-300"
              >
                <option value="">— Selecciona —</option>
                {clientes.map((c) => (
                  <option key={getClienteId(c)} value={getClienteId(c)}>
                    {getClienteNombre(c)} ({getClienteId(c)})
                  </option>
                ))}
              </select>
            </div>

            {/* Folio */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Folio{" "}
              </label>
              <input
                type="text"
                name="folio"
                value={form.folio}
                onChange={onChangeHeader}
                className="w-full rounded-xl border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-300"
                placeholder="V-0001"
              />
            </div>

            {/* Fecha */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fecha{" "}
              </label>
              <input
                type="date"
                name="fecha"
                value={form.fecha}
                onChange={onChangeHeader}
                className="w-full rounded-xl border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-300"
              />
            </div>

            <div className="md:col-span-4 -mt-2">
              <span className="text-sm text-gray-600">
                <strong>Total estimado:</strong> ${total.toFixed(2)}
              </span>
            </div>
          </section>

          {/* ========== SECCIÓN RESERVA OPCIONAL ========== */}
          {form.idCliente && reservasCliente.length > 0 && (
            <section className="bg-pink-50 border border-pink-200 rounded-xl p-4 shadow-inner">
              <h3 className="text-lg font-semibold text-pink-700 mb-3">
                Seleccione una reservación
              </h3>

              {/* Select de reserva */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reserva (opcional)
                  </label>
                  <select
                    value={reservaSeleccionadaId}
                    onChange={onSelectReserva}
                    className="w-full rounded-xl border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-300"
                  >
                    <option value="">— Sin reserva —</option>
                    {reservasCliente.map((r) => (
                      <option key={r.id} value={r.id}>
                        {`#${r.id} Mesa ${r.mesaNumero ?? r.mesaId ?? "?"} — ${
                          r.fecha
                        } ${r.hora} (${r.estado})`}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Estado de reserva */}
                {reservaInfo && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Estado
                    </label>
                    <input
                      disabled
                      value={reservaInfo.estado || ""}
                      className="w-full bg-gray-100 rounded-xl border border-gray-200 px-4 py-2 text-gray-700"
                    />
                  </div>
                )}
              </div>

              {/* Detalles de la reserva elegida */}
              {reservaInfo && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-700">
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
                  </div>

                  {/* Mesero */}
                  <div className="bg-white rounded-xl border border-pink-200 p-3 shadow-sm">
                    <p className="text-gray-500 font-semibold text-xs uppercase">
                      Mesero asignado
                    </p>
                    <p className="text-pink-700 font-bold">
                      {reservaInfo.meseroNombre || "—"}
                    </p>
                    {reservaInfo.empleadoId && (
                      <p className="text-xs text-gray-500">
                        ID: {reservaInfo.empleadoId}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* ========== SECCIÓN PRODUCTOS ========== */}
          <section className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            {/* Producto */}
            <div className="md:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Producto
              </label>
              <select
                value={selProductoId}
                onChange={(e) => setSelProductoId(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-300"
              >
                <option value="">— Selecciona —</option>
                {productos.map((p) => (
                  <option key={getProductoId(p)} value={getProductoId(p)}>
                    {getProductoNombre(p)} — $
                    {getProductoPrecio(p).toFixed(2)}
                  </option>
                ))}
              </select>
            </div>

            {/* Cantidad */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cantidad
              </label>
              <input
                type="number"
                min="1"
                value={cantidad}
                onChange={(e) => setCantidad(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-300"
              />
            </div>

            <div className="md:col-span-4">
              <button
                type="button"
                onClick={addItem}
                className="bg-pink-600 hover:bg-pink-700 text-white px-5 py-2 rounded-xl shadow-md transition"
              >
                Agregar producto
              </button>
            </div>
          </section>

          {/* TABLA DE ITEMS */}
          <section className="overflow-x-auto rounded-xl shadow-md">
            <table className="min-w-full bg-white rounded-xl overflow-hidden">
              <thead className="bg-pink-600 text-white">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold">
                    Producto
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">
                    Precio
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">
                    Cantidad
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">
                    Subtotal
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-pink-100">
                {items.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-6 text-center text-sm text-gray-500"
                    >
                      Sin productos agregados
                    </td>
                  </tr>
                ) : (
                  items.map((it) => (
                    <tr key={it.idProducto}>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {it.nombre}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        ${it.precio.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {it.cantidad}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        ${it.subtotal.toFixed(2)}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          type="button"
                          onClick={() => removeItem(it.idProducto)}
                          className="bg-pink-200 hover:bg-pink-300 text-white px-4 py-2 rounded-lg shadow-md transition"
                        >
                          Quitar
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>

              {items.length > 0 && (
                <tfoot>
                  <tr>
                    <td
                      colSpan={3}
                      className="px-6 py-4 text-right text-sm font-semibold"
                    >
                      Total:
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold">
                      ${total.toFixed(2)}
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              )}
            </table>
          </section>

          {/* BOTONES */}
          <section className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="bg-pink-600 hover:bg-pink-700 disabled:opacity-60 text-white px-5 py-2 rounded-xl shadow-md transition"
            >
              {saving ? "Guardando..." : "Guardar Venta"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/venta")}
              className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-5 py-2 rounded-xl transition"
            >
              Cancelar
            </button>
          </section>
        </form>
      </div>
    </div>
  );
};

export default CreateVentaComponent;
