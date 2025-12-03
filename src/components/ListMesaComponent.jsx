import React, { useEffect, useState } from "react";
import { listMesas, eliminarMesa } from "../Service/MesaService";
import { Link, useNavigate } from "react-router-dom";
import { Trash2, SquarePen } from "lucide-react";

const ListMesaComponent = () => {
  const [mesas, setMesas] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    cargarMesas();
  }, []);

  function cargarMesas() {
    setError("");
    listMesas()
      .then((res) => {
        const rows = Array.isArray(res.data) ? res.data : res.data?.content ?? [];
        setMesas(rows || []);
      })
      .catch(() => setError("No se pudo cargar la lista de mesas"));
  }

  const editarMesa = (id) => navigate(`/mesa/editar/${id}`);

  function eliminar(id) {
    eliminarMesa(id)
      .then(() => cargarMesas())
      .catch(() => setError("No se pudo eliminar la mesa"));
  }

  const getId = (m) => m?.id;
  const getNumero = (m) => m?.numero ?? "—";
  const getCapacidad = (m) => m?.capacidad ?? "—";
  const getUbicacion = (m) => m?.ubicacion ?? "—";

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-r from-pink-200 to-pink-500 p-6">
      <div className="bg-white rounded-2xl shadow-2xl p-4 w-full max-w-5xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-pink-600">Mesas</h2>

          {/* Mantener botón de nuevo */}
          <Link
            to="/mesa/nueva"
            className="bg-pink-600 text-white px-4 py-2 rounded-lg hover:bg-pink-700 transition-colors duration-200"
          >
            + Nueva Mesa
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
                <th className="px-6 py-3 text-left text-sm font-semibold">Número</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Capacidad</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Ubicación</th>
                <th className="px-3 py-3 text-left text-sm font-semibold">Opciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-pink-100">
              {mesas.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-6 text-center text-sm text-gray-500">
                    Sin registros
                  </td>
                </tr>
              ) : (
                mesas.map((m) => {
                  const id = getId(m);
                  return (
                    <tr key={id} className="hover:bg-pink-50 transition-colors duration-200">
                      <td className="px-6 py-4 text-sm text-gray-700">{id}</td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-800">{getNumero(m)}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{getCapacidad(m)}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{getUbicacion(m)}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            className="bg-pink-200 hover:bg-pink-300 text-white p-4 font-semibold py-2 rounded-lg shadow-md transition"
                            onClick={() => editarMesa(id)}
                            title="Editar"
                          >
                            <SquarePen className="text-pink-800" />
                          </button>
                          <button
                            className="bg-pink-200 hover:bg-pink-300 text-white font-semibold px-4 py-2 rounded-lg shadow-md transition"
                            onClick={() => eliminar(id)}
                            title="Eliminar"
                          >
                            <Trash2 className="text-pink-800" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ListMesaComponent;
