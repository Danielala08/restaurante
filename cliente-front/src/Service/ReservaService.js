import axios from "axios";

const API_BASE = import.meta.env.VITE_API_RESERVAS_URL ?? "http://172.185.38.168:8082";
const BASE_URL = `${API_BASE}/api/reservas`;

export const listReservas        = ()                   => axios.get(BASE_URL);
export const getReservaById      = (id)                 => axios.get(`${BASE_URL}/${id}`);
export const crearReserva        = (dto)                => axios.post(BASE_URL, dto);
export const eliminarReserva     = (id)                 => axios.delete(`${BASE_URL}/${id}`);

// confirmar (POST /api/reservas/{id}/confirmar/{empleadoId})
export const confirmarReserva    = (id, empleadoId)     => axios.post(`${BASE_URL}/${id}/confirmar/${empleadoId}`);

// mesas disponibles (GET /api/reservas/mesas-disponibles/{fecha}/{hora})
export const mesasDisponibles    = (fecha, hora)        => axios.get(`${BASE_URL}/mesas-disponibles/${fecha}/${hora}`);

export const listReservasByCliente = (clienteId) => {
  return axios.get(`${BASE_URL}/cliente/${clienteId}`);
};