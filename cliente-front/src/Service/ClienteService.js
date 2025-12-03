import React from 'react'
import axios from 'axios';

const REST_API_BASE_URL='http://136.111.60.164:8080/api/cliente';

export const listClientes = () => axios.get(REST_API_BASE_URL); 
export const getCliente = (id) => axios.get(`${REST_API_BASE_URL}/${id}`);

 //export const crearCliente=(cliente)=> axios.get(REST_API_BASE_URL);

export const actualizarCliente = (id, dto) => axios.put(`${REST_API_BASE_URL}/${id}`, dto); // 👈
// Eliminar cliente
export const eliminarCliente = (clienteId) =>
  axios.delete(`${REST_API_BASE_URL}/${clienteId}`);

export const updateCliente = (id, data) => axios.put(`${REST_API_BASE_URL}/${id}`, data);
