import React, { useEffect, useState } from "react";
import { listTipos, eliminarTipo } from "../Service/TipoService";
import { Link, useNavigate } from "react-router-dom";
import { Trash2, SquarePen } from 'lucide-react';

const ListTipoProductoComponent = () => {
  const [tipos, setTipos] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    getAllTipos();
  }, []);

  function getAllTipos() {
    setError("");
    listTipos()
      .then((res) => {
        const rows = Array.isArray(res.data) ? res.data : (res.data?.content ?? []);
        setTipos(rows || []);
      })
      .catch(() => setError("No se pudo cargar la lista de tipos"));
  }

  const actualizaTipo = (id) => {
    navigate(`/tipo/editar/${id}`);
  };

  function eliminar(id) {
    eliminarTipo(id)
      .then(() => {
        getAllTipos();
      })
      .catch(() => setError("No se pudo eliminar el tipo"));
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-r from-pink-200 to-pink-500 p-6">
      <div className="bg-white rounded-2xl shadow-2xl p-4 w-full max-w-5xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-pink-600">Tipos de Producto</h2>
          {/* Mantener botón de nuevo */}
          <Link
            to="/tipo/nuevo"
            className="bg-pink-600 text-white px-4 py-2 rounded-lg hover:bg-pink-700 transition-colors duration-200"
          >
            + Nuevo Tipo
          </Link>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        <div className="overflow-x-auto rounded-xl shadow-md">
          <table className="min-w-full bg-white rounded-xl overflow-hidden">
            <thead className="bg-pink-600 text-white">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold">ID</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Tipo</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Descripción</th>
                <th className="px-3 py-3 text-left text-sm font-semibold">Opciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-pink-100">
              {tipos.map((t) => (
                <tr key={t.id ?? t.idTipo} className="hover:bg-pink-50 transition-colors duration-200">
                  <td className="px-6 py-4 text-sm text-gray-700">{t.id ?? t.idTipo}</td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-800">{t.tipo ?? t.nombre ?? "—"}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{t.descripcion ?? "—"}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                     
                           <button
                              className="bg-pink-200 hover:bg-pink-300 text-white p-4 font-semibold py-2 rounded-lg shadow-md transition"
                              onClick={() => actualizaTipo(t.id ?? t.idTipo)}
                              title="Editar"
                            >
                               <SquarePen className="text-pink-800" />
                            </button>


                        <button
                             className="bg-pink-200 hover:bg-pink-300 text-white font-semibold px-4 py-2 rounded-lg shadow-md transition"
                             onClick={() => eliminar(t.id ?? t.idTipo)}
                             title="Eliminar"
                        >
                           <Trash2 className="text-pink-800" />
                        </button>
                     
                    </div>
                  </td>
                </tr>
              ))} 
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ListTipoProductoComponent;
