// src/assets/components/ListClientComponents.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { listClientes, eliminarCliente } from '../Service/ClienteService';
import { useNavigate } from 'react-router-dom';
import { Trash2, SquarePen, Search } from 'lucide-react';

export const ListClientComponents = () => {
  const [Clientes, setClientes] = useState([]);
  const [q, setQ] = useState(''); // ⬅️ búsqueda por nombre
  const navigate = useNavigate();

  useEffect(() => {
    getAllClientes();
  }, []);

  function getAllClientes() {
    listClientes()
      .then((response) => {
        const rows = Array.isArray(response.data)
          ? response.data
          : response.data?.content ?? [];
        setClientes(rows || []);
      })
      .catch((error) => {
        console.error(error);
      });
  }

  const actualizaCliente = (id) => {
    navigate(`/cliente/editar/${id}`);
  };

  function eliminar(id) {
    eliminarCliente(id)
      .then(() => getAllClientes())
      .catch((error) => console.error(error));
  }

  // ===== Helpers de búsqueda =====
  const nombreCliente = (c) =>
    c?.nombreCliente ?? c?.nombre ?? c?.cliente ?? '';

  const norm = (s) =>
    String(s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // quita acentos
      .toLowerCase()
      .trim();

  const filtrados = useMemo(() => {
    const nq = norm(q);
    if (!nq) return Clientes;
    return Clientes.filter((c) => norm(nombreCliente(c)).includes(nq));
  }, [Clientes, q]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-r from-pink-200 to-pink-200 p-6">
      <div className="bg-white rounded-2xl shadow-2xl p-4 w-full max-w-5xl">
        <h2 className="text-3xl font-bold text-pink-600 mb-4 text-center">
          Lista de Clientes
        </h2>

        {/* 🔎 Buscador por nombre */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Buscar cliente
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-pink-500" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Escribe el nombre…"
              className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 focus:ring-2 focus:ring-pink-400 outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl shadow-md">
          <table className="min-w-full bg-white rounded-xl overflow-hidden">
            <thead className="bg-pink-600 text-white">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold">Id Cliente</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Nombre Cliente</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Número de teléfono</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Correo Electrónico</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Opciones</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-pink-100">
              {filtrados.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-6 text-center text-sm text-gray-500">
                    {q ? 'Sin resultados para tu búsqueda' : 'Sin registros'}
                  </td>
                </tr>
              ) : (
                filtrados.map((cliente) => (
                  <tr key={cliente.id} className="hover:bg-pink-50 transition-colors duration-200">
                    <td className="px-6 py-4 text-sm text-gray-700">{cliente.id}</td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-800">
                      {cliente.nombreCliente ?? cliente.nombre}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">{cliente.telefono}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{cliente.correo}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          className="bg-pink-200 hover:bg-pink-300 text-white p-4 font-semibold py-2 rounded-lg shadow-md transition"
                          onClick={() => actualizaCliente(cliente.id)}
                          title="Editar"
                        >
                          <SquarePen className="text-pink-800" />
                        </button>
                        <button
                          className="bg-pink-200 hover:bg-pink-300 text-white font-semibold px-4 py-2 rounded-lg shadow-md transition"
                          onClick={() => eliminar(cliente.id)}
                          title="Eliminar"
                        >
                          <Trash2 className="text-pink-800" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ListClientComponents;
