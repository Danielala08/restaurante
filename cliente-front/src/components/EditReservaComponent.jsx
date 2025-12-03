import React, { useEffect, useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getReservaById, confirmarReserva } from "../Service/ReservaService";
import { listEmpleados } from "../Service/EmpleadoService";
import { getMesaById } from "../Service/MesaService";

const EditReservaComponent = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // reserva sin detalles de mesa todavía
  const [reserva, setReserva] = useState({
    id: "",
    clienteId: "",
    fecha: "",
    hora: "",
    estado: "",
    empleadoId: "",
    mesaId: "", // <- importante en este flujo
  });

  // mesa cargada aparte
  const [mesa, setMesa] = useState({
    id: "",
    numero: "",
    capacidad: "",
    ubicacion: "",
  });

  const [empleados, setEmpleados] = useState([]);
  const [error, setError] = useState("");
  const [loadingConfirm, setLoadingConfirm] = useState(false);

  // helper para formatear fecha
  const normalizarFechaStr = (str) => (str ? str.substring(0, 10) : "");
  const fechaReserva = normalizarFechaStr(reserva.fecha);

  // hoy
  const hoy = useMemo(() => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }, []);

  const puedeConfirmar =
    fechaReserva === hoy &&
    reserva.estado?.toLowerCase() !== "confirmada";

  // Cargar reserva, luego mesa, y empleados
  useEffect(() => {
    let mesaIdTemp = null;

    // 1. Traer la reserva
    getReservaById(id)
      .then((res) => {
        const data = res.data;
        console.log("👉 Reserva cruda:", data);

        // asumimos este formato plano: mesaId, clienteId, etc.
        const reservNorm = {
          id: data.id ?? "",
          clienteId: data.clienteId ?? data.idCliente ?? "",
          fecha: data.fecha ?? "",
          hora: data.hora ?? "",
          estado: data.estado ?? "pendiente",
          empleadoId: data.empleadoId ?? "",
          mesaId: data.mesaId ?? (data.mesa?.id ?? ""),
        };

        mesaIdTemp = reservNorm.mesaId;
        setReserva(reservNorm);

        // 2. si tengo mesaId -> cargo mesa aparte
        if (mesaIdTemp) {
          getMesaById(mesaIdTemp)
            .then((respMesa) => {
              const m = respMesa.data;
              console.log("👉 Mesa cruda:", m);

              setMesa({
                id: m.id ?? "",
                numero: m.numero ?? "",
                capacidad: m.capacidad ?? "",
                ubicacion: m.ubicacion ?? "",
              });
            })
            .catch((err) => {
              console.error("No pude cargar la mesa", err?.response || err);
              setMesa({
                id: mesaIdTemp,
                numero: "(sin datos)",
                capacidad: "—",
                ubicacion: "—",
              });
            });
        }
      })
      .catch((err) => {
        console.error("❌ Error getReservaById:", err?.response || err);
        setError("No se pudo cargar la reserva.");
      });

    // 3. Traer empleados
    listEmpleados()
      .then((empsRes) => {
        console.log("👉 Empleados crudos:", empsRes.data);
        setEmpleados(empsRes.data || []);
      })
      .catch((err) => {
        console.error("No se pudieron cargar los empleados:", err?.response || err);
      });
  }, [id]);

  // filtrar solo meseros
  const meseros = useMemo(() => {
    return empleados.filter(
      (emp) => emp.puesto && emp.puesto.toLowerCase() === "mesero"
    );
  }, [empleados]);

  // asignar mesero
  const handleMeseroChange = (e) => {
    const value = e.target.value;
    setReserva((prev) => ({ ...prev, empleadoId: value }));
  };

  // confirmar reserva
  const handleConfirmar = async () => {
    if (!puedeConfirmar) {
      alert(
        `Solo se puede confirmar el mismo día de la reserva.\nFecha reserva: ${fechaReserva}\nHoy: ${hoy}`
      );
      return;
    }

    if (!reserva.empleadoId) {
      alert("Debes asignar un mesero antes de confirmar.");
      return;
    }

    const ok = confirm(
      "¿Confirmar esta reserva? Se asignará el mesero y se marcará como confirmada."
    );
    if (!ok) return;

    try {
      setLoadingConfirm(true);
      await confirmarReserva(reserva.id || id, reserva.empleadoId);
      alert("Reserva confirmada ✅");
      navigate("/reserva");
    } catch (err) {
      console.error("❌ Error confirmarReserva:", err?.response || err);
      alert("No se pudo confirmar la reserva ❌");
    } finally {
      setLoadingConfirm(false);
    }
  };

  // pintar mesa usando el estado `mesa` que viene de MesaService
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-pink-200 via-pink-300 to-pink-400 p-6">
      <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-3xl">
        <h2 className="text-3xl font-bold text-center text-pink-700 mb-2">
          Detalle de Reserva
        </h2>
        <p className="text-center text-gray-600 text-sm mb-6">
          Confirma la reserva y asigna el mesero de atención.
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>
        )}

        {/* INFO GENERAL */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {/* Columna izquierda */}
          <div className="bg-pink-50 rounded-xl p-4 border border-pink-200">
            <p className="text-xs text-gray-500 font-semibold mb-1">Cliente (ID)</p>
            <p className="text-gray-800 text-lg font-semibold leading-tight">
              {reserva.clienteId || "—"}
            </p>

            <p className="text-xs text-gray-500 font-semibold mt-4 mb-1">
              Fecha reservada
            </p>
            <p className="text-gray-800 text-lg font-semibold leading-tight">
              {fechaReserva || "—"}
            </p>

            <p className="text-xs text-gray-500 font-semibold mt-4 mb-1">Hora</p>
            <p className="text-gray-800 text-lg font-semibold leading-tight">
              {reserva.hora || "—"}
            </p>
          </div>

          {/* Columna derecha - mesa */}
          <div className="bg-pink-50 rounded-xl p-4 border border-pink-200">
            <p className="text-xs text-gray-500 font-semibold mb-1">
              Mesa asignada
            </p>
            <p className="text-gray-800 text-lg font-semibold leading-tight">
              Mesa {mesa.numero || "—"}
            </p>

            <p className="text-xs text-gray-500 font-semibold mt-4 mb-1">
              Capacidad
            </p>
            <p className="text-gray-800 text-lg font-semibold leading-tight">
              {mesa.capacidad
                ? `${mesa.capacidad} personas`
                : "—"}
            </p>

            <p className="text-xs text-gray-500 font-semibold mt-4 mb-1">
              Ubicación
            </p>
            <p className="text-gray-800 text-lg font-semibold leading-tight">
              {mesa.ubicacion || "—"}
            </p>
          </div>
        </div>

        {/* ESTADO + MESERO */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 mb-6">
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Estado actual
            </label>
            <input
              type="text"
              readOnly
              value={reserva.estado || "pendiente"}
              className="w-full rounded-xl border border-gray-300 px-3 py-2 shadow-sm bg-gray-100 text-gray-600 cursor-not-allowed"
            />
            <p className="text-xs text-gray-500 mt-1">
              "pendiente" / "confirmada". Las pendientes aparecen primero.
            </p>
          </div>

          {/* Mesero */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Mesero asignado *
            </label>
            <select
              className="w-full rounded-xl border border-gray-300 px-3 py-2 shadow-sm focus:border-pink-500 focus:ring focus:ring-pink-200"
              value={reserva.empleadoId || ""}
              onChange={handleMeseroChange}
              required
              disabled={(reserva.estado || "").toLowerCase() === "confirmada"}
            >
              <option value="">
                {meseros.length === 0
                  ? "No hay meseros disponibles"
                  : "— Selecciona mesero —"}
              </option>
              {meseros.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre} {m.apellido || ""}
                </option>
              ))}
            </select>

            <p className="text-xs text-gray-500 mt-1">
              Solo empleados con puesto "Mesero".
            </p>
          </div>
        </div>

        {/* AVISO */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-800 mb-6">
          <p className="font-semibold mb-1">Regla de confirmación:</p>
          <p>
            Solo puedes confirmar esta reserva el mismo día de la visita.
            <br />
            <span className="font-medium">
              Fecha de la reserva: {fechaReserva || "—"}
            </span>{" "}
            ·{" "}
            <span className="font-medium">Hoy: {hoy}</span>
          </p>
        </div>

        {/* BOTONES */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            disabled={!puedeConfirmar || loadingConfirm}
            onClick={handleConfirmar}
            className={`flex-1 font-semibold py-3 rounded-xl shadow-md transition text-white ${
              !puedeConfirmar || loadingConfirm
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-green-600 hover:bg-green-700"
            }`}
          >
            {loadingConfirm ? "Confirmando..." : "Confirmar Reserva"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/reserva")}
            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold py-3 rounded-xl transition shadow"
          >
            Volver
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditReservaComponent;
