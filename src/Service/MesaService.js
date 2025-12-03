import axios from "axios";

const API_BASE = import.meta.env.VITE_API_RESERVACIONES_URL ?? "http://172.185.38.168:8082";
const BASE_URL = `${API_BASE}/api/mesas`;

export const listMesas = () => axios.get(BASE_URL);
export const getMesaById = (id) => axios.get(`${BASE_URL}/${id}`);
export const crearMesa = (dto) => axios.post(BASE_URL, dto);
export const actualizarMesa = (id, dto) => axios.put(`${BASE_URL}/${id}`, dto);
export const eliminarMesa = (id) => axios.delete(`${BASE_URL}/${id}`);
