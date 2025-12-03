import React, { useEffect, useState } from "react";
import { crearReserva, mesasDisponibles } from "../Service/ReservaService";
import { listClientes } from "../Service/ClienteService";
import { useNavigate, Link } from "react-router-dom";
import { getCurrentUser } from "../Service/AuthService"; // 👈 IMPORTANTE

const CreateReservaComponent = () => {
  const navigate = useNavigate();

  // 👤 Usuario actual desde AuthService
  const currentUser = getCurrentUser();
  const isClienteRole =
    currentUser?.role === "CLIENTE" ||
    (Array.isArray(currentUser?.roles) &&
      currentUser.roles.includes("CLIENTE"));

  const [form, setForm] = useState({
    clienteId: "",
    fecha: "",
    hora: "",
    mesaId: "",
  });

  const [clientes, setClientes] = useState([]);
  const [clienteActual, setClienteActual] = useState(null);
  const [mesas, setMesas] = useState([]);
  const [loadingClientes, setLoadingClientes] = useState(true);
  const [checkingMesas, setCheckingMesas] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  // ✅ HOY en formato YYYY-MM-DD local (para min de fecha)
  const getTodayStr = () => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };
  const todayStr = getTodayStr();

  // Cargar clientes
  useEffect(() => {
    setError("");
    setLoadingClientes(true);
    listClientes()
      .then((res) => {
        const rows = Array.isArray(res.data)
          ? res.data
          : res.data?.content ?? [];
        setClientes(rows || []);

        // 👇 Si el usuario es CLIENTE, buscamos su cliente
        if (isClienteRole && currentUser?.username) {
          const found = (rows || []).find((c) => {
            const userNameCliente =
              c.username ??
              c.usuario?.username ??
              c.userName ??
              null;

            const idUsuarioCliente =
              c.idUsuario ??
              c.usuario?.id ??
              c.usuario?.idusuario ??
              null;

            const matchByUsername =
              userNameCliente &&
              currentUser.username &&
              userNameCliente.toLowerCase() ===
                currentUser.username.toLowerCase();

            const matchById =
              idUsuarioCliente != null &&
              currentUser.id != null &&
              Number(idUsuarioCliente) === Number(currentUser.id);

            return matchByUsername || matchById;
          });

          console.log("currentUser:", currentUser);
          console.log("cliente encontrado:", found);

          if (found) {
            setClienteActual(found);
            setForm((f) => ({
              ...f,
              clienteId: String(found.id),
            }));
          } else {
            setError(
              "No se encontró un cliente asociado a tu usuario. Contacta al personal para registrarte."
            );
          }
        }
      })
      .catch((err) => {
        console.error(
          "GET /api/cliente ERROR:",
          err?.response?.status,
          err?.response?.data
        );
        const msg =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          "No se pudieron cargar los clientes";
        setError(msg);
      })
      .finally(() => setLoadingClientes(false));
  }, [isClienteRole, currentUser?.username, currentUser?.id]);

  // Consultar mesas disponibles cuando haya fecha+hora
  const canCheckMesas = form.fecha && form.hora;

  useEffect(() => {
    setMesas([]);
    setForm((f) => ({ ...f, mesaId: "" }));
    setInfo("");
    if (!canCheckMesas) return;

    setCheckingMesas(true);
    mesasDisponibles(form.fecha, form.hora)
      .then((res) => {
        const rows = Array.isArray(res.data)
          ? res.data
          : res.data?.content ?? [];
        setMesas(rows || []);
        if ((rows || []).length === 0)
          setInfo("No hay mesas disponibles para esa fecha y hora.");
      })
      .catch((err) => {
        console.error(
          "GET mesas-disponibles ERROR:",
          err?.response?.status,
          err?.response?.data
        );
        const msg =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          "No se pudieron obtener las mesas disponibles";
        setError(msg);
      })
      .finally(() => setCheckingMesas(false));
  }, [form.fecha, form.hora, canCheckMesas]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    setError("");
    setInfo("");

    const clienteId = Number(form.clienteId);
    const mesaId = Number(form.mesaId);

    if (!Number.isFinite(clienteId) || clienteId <= 0)
      return setError("Selecciona un cliente.");
    if (!form.fecha) return setError("Selecciona una fecha.");
    if (!form.hora) return setError("Selecciona una hora (HH:mm).");

    if (form.fecha < todayStr) {
      return setError("No puedes seleccionar una fecha anterior a hoy.");
    }

    if (form.hora < "09:00" || form.hora > "20:00") {
      return setError("La hora debe estar entre 09:00 am y 08:00 pm.");
    }

    if (!Number.isFinite(mesaId) || mesaId <= 0)
      return setError("Selecciona una mesa disponible.");

    const payload = {
      clienteId,
      mesaId,
      fecha: form.fecha,
      hora: form.hora,
    };

    setSaving(true);
    crearReserva(payload)
      .then(() => navigate("/reserva"))
      .catch((err) => {
        console.error(
          "POST /api/reservas ERROR:",
          err?.response?.status,
          err?.response?.data
        );
        const msg =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          "No se pudo crear la reservación";
        setError(msg);
      })
      .finally(() => setSaving(false));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-pink-200 to-pink-500 p-6">
      <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-3xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold text-pink-600">
            Nueva Reservación
          </h2>
          <Link
            to="/reserva"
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
        {info && !error && (
          <div className="mb-4 p-3 bg-yellow-100 text-yellow-800 rounded-lg">
            {info}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-5">
          {/* Cliente */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cliente *
            </label>

            {isClienteRole ? (
              <>
                <div className="w-full rounded-xl border border-gray-200 px-4 py-2 bg-gray-50 text-gray-800">
                  {clienteActual
                    ? clienteActual.nombreCliente ??
                      clienteActual.nombre ??
                      currentUser?.nombre ??
                      currentUser?.username
                    : "Tu cuenta no está vinculada a un cliente."}
                </div>
                <input
                  type="hidden"
                  name="clienteId"
                  value={form.clienteId}
                />
                {loadingClientes && (
                  <p className="text-xs text-gray-500 mt-1">
                    Buscando tu registro de cliente…
                  </p>
                )}
              </>
            ) : (
              <>
                <select
                  name="clienteId"
                  value={form.clienteId}
                  onChange={onChange}
                  disabled={loadingClientes}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-pink-300"
                >
                  <option value="">-- Selecciona cliente --</option>
                  {clientes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre ?? c.nombreCliente ?? `Cliente #${c.id}`}
                    </option>
                  ))}
                </select>
                {loadingClientes && (
                  <p className="text-xs text-gray-500 mt-1">
                    Cargando clientes…
                  </p>
                )}
              </>
            )}
          </div>

          {/* Fecha y hora */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fecha *
              </label>
              <input
                type="date"
                name="fecha"
                value={form.fecha}
                onChange={onChange}
                min={todayStr}
                className="w-full rounded-xl border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-300"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Hora *
              </label>
              <input
                type="time"
                name="hora"
                value={form.hora}
                onChange={onChange}
                step="60"
                min="09:00"
                max="20:00"
                className="w-full rounded-xl border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-300"
              />
              <p className="text-xs text-gray-500 mt-1">
                Horario: 09:00 a 20:00
              </p>
            </div>
          </div>

          {/* Mesas disponibles */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mesa disponible *{" "}
              {checkingMesas && (
                <em className="text-xs text-gray-500">(buscando…)</em>
              )}
            </label>
            <select
              name="mesaId"
              value={form.mesaId}
              onChange={onChange}
              disabled={!mesas.length || !canCheckMesas}
              className="w-full rounded-xl border border-gray-200 px-4 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-pink-300"
            >
              <option value="">-- Selecciona mesa --</option>
              {mesas.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.numero} (cap: {m.capacidad}){" "}
                  {m.ubicacion ? `- ${m.ubicacion}` : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Botones */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving || !mesas.length}
              className="bg-pink-600 hover:bg-pink-700 disabled:opacity-60 text-white px-5 py-2 rounded-xl shadow-md transition"
            >
              {saving ? "Guardando..." : "Crear reservación"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/reserva")}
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

export default CreateReservaComponent;
