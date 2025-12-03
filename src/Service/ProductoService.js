import axios from "axios";
const API_PRODUCTOS = "http://72.60.226.70:8081/api/producto";

export const listProductos = () => axios.get(API_PRODUCTOS);

// payload con objeto tipo { id: ... } para tu @ManyToOne
export const createProducto = (payload) => axios.post(API_PRODUCTOS, payload);

// Actualizar producto
export const updateProducto = (id, productoDto) => axios.put(`${API_PRODUCTOS}/${id}`, productoDto);

// Eliminar producto
export const eliminarProducto = (id) => axios.delete(`${API_PRODUCTOS}/${id}`);

export const getProducto = (id) =>
  axios.get(`${API_PRODUCTOS}/${id}`);

export const subirImagenProducto = (id, file) => {
  const fd = new FormData();
  fd.append("file", file);
  return axios.post(`${API_PRODUCTOS}/${id}/imagen`, fd, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  };
  export const deleteImagenProducto = (id) =>
  axios.delete(`${API_PRODUCTOS}/${id}/imagen`);