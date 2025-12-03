import axios from "axios";

const API_BASE = import.meta.env.VITE_API_RESERVAS_URL ?? "http://172.185.38.168:8082";
const BASE_URL = `${API_BASE}/api/empleados`;

export const listEmpleados   = ()         => axios.get(BASE_URL);
export const getEmpleadoById = (id)       => axios.get(`${BASE_URL}/${id}`);
export const crearEmpleado   = (dto)      => axios.post(BASE_URL, dto);
export const actualizarEmpleado = (id,dto)=> axios.put(`${BASE_URL}/${id}`, dto);
export const eliminarEmpleado  = (id)     => axios.delete(`${BASE_URL}/${id}`);
