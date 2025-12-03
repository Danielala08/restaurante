// src/Service/api.js
import axios from "axios";

const api = axios.create({ baseURL: "http://136.111.60.164:8080" }); // gateway o restaurante

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token"); // cambia si usas otra key
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
