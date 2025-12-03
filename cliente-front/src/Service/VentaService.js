// src/assets/Service/VentaService.js
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_FONDA_URL ?? "http://72.60.226.70:8081";
const BASE_URL = `${API_BASE}/api/venta`;

// Listar todas las ventas
export const listVentas = (params) => axios.get(BASE_URL, { params });

// Obtener venta por ID
export const getVentaById = (id) => axios.get(`${BASE_URL}/${id}`);

// Crear venta
export const crearVenta = (ventaDto) => axios.post(BASE_URL, ventaDto);

export const updateVenta = (id, ventaDto) => axios.put(`${BASE_URL}/${id}`, ventaDto);
export const eliminarVenta = (id) => axios.delete(`${BASE_URL}/${id}`);

export const agregarDetalle = (ventaId, { idProducto, cantidad }) =>
  axios.post(`${BASE_URL}/${ventaId}/detalle`, null, {
    params: { productoId: idProducto, cantidad },
  });