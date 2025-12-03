import axios from "axios";
const API_TIPOS = "http://72.60.226.70:8081/api/tipo";

export const listTipos = () => axios.get(API_TIPOS);

export const createTipo = (payload) => axios.post(API_TIPOS, payload);


// Actualizar tipo
export const updateTipo = (id, tipoDto) => axios.put(`${API_TIPOS}/${id}`, tipoDto);

// Eliminar tipo
export const eliminarTipo = (id) => axios.delete(`${API_TIPOS}/${id}`);

export const getTipo = (id) => axios.get(`${API_TIPOS}/${id}`);
