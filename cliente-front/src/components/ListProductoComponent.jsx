// src/assets/components/ListProductoComponent.jsx
import React, { useEffect, useMemo, useState } from "react";
import { listProductos, eliminarProducto } from "../Service/ProductoService";
import { listTipos } from "../Service/TipoService";
import { Link, useNavigate } from "react-router-dom";
import { Trash2, SquarePen, ImageOff, Search } from "lucide-react";
import { getCurrentUser } from "../Service/AuthService";

const BACKEND_BASE = "http://localhost:8083"; // ajusta si tu API corre en otro host/puerto

const ListProductoComponent = () => {
  const [productos, setProductos] = useState([]);
  const [tipos, setTipos] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // ===== Usuario logueado (igual que en HeaderComponent) =====
  const [user, setUser] = useState(() => getCurrentUser());

  useEffect(() => {
    setUser(getCurrentUser()); // por si recargas o cambias sesión
    getAll();
  }, []);

  // ¿Es cliente?
  const mainRole = user
    ? user.role ||
      (Array.isArray(user.roles) ? user.roles[0] : user.roles) ||
      "SIN ROL"
    : null;

  const esCliente =
    typeof mainRole === "string" &&
    mainRole.toUpperCase().includes("CLIENTE","MESERO","CAJERO",);

  // ===== Filtros UI =====
  const [q, setQ] = useState(""); // nombre
  const [tipoId, setTipoId] = useState(""); // tipo (id)
  const [minPrice, setMinPrice] = useState(""); // precio mínimo
  const [maxPrice, setMaxPrice] = useState(""); // precio máximo

  function getAll() {
    setError("");
    Promise.all([listProductos(), listTipos()])
      .then(([resProd, resTipos]) => {
        const rows = Array.isArray(resProd.data)
          ? resProd.data
          : resProd.data?.content ?? [];
        setProductos(rows || []);

        const trows = Array.isArray(resTipos.data)
          ? resTipos.data
          : resTipos.data?.content ?? [];
        setTipos(trows || []);
      })
      .catch(() =>
        setError("No se pudo cargar la lista de productos/tipos")
      );
  }

  const actualizaProducto = (id) => {
    if (esCliente) return; // seguridad extra en front
    navigate(`/producto/editar/${id}`);
  };

  function eliminar(id) {
    if (esCliente) return; // seguridad extra en front
    eliminarProducto(id)
      .then(() => getAll())
      .catch(() => setError("No se pudo eliminar el producto"));
  }

  // ===== Helpers =====
  const getTipoNombre = (p) =>
    p?.tipo?.tipo || p?.tipo?.nombre || p?.tipo || "—";
  const getId = (p) => p?.id_producto ?? p?.id ?? p?.idProducto;
  const getTipoIdFromProd = (p) =>
    p?.tipo?.id ?? p?.tipo?.idTipo ?? p?.idTipo ?? p?.tipoId ?? null;

  const getImgSrc = (p) => {
    if (p?.imagenUrl) return p.imagenUrl;
    if (p?.imagen) return `${BACKEND_BASE}/uploads/${p.imagen}`;
    return null;
  };

  const norm = (s) =>
    String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();

  const toNum = (v) => (Number.isFinite(+v) ? +v : NaN);

  // ===== Filtrado =====
  const filtrados = useMemo(() => {
    const nq = norm(q);
    const hasMin = minPrice !== "" && !isNaN(toNum(minPrice));
    const hasMax = maxPrice !== "" && !isNaN(toNum(maxPrice));
    const nMin = toNum(minPrice);
    const nMax = toNum(maxPrice);

    return (productos || []).filter((p) => {
      // nombre
      const matchNombre = nq ? norm(p?.nombre).includes(nq) : true;

      // tipo
      const pid = getTipoIdFromProd(p);
      const matchTipo = tipoId ? String(pid) === String(tipoId) : true;

      // precio
      const precio = toNum(p?.precio);
      const matchMin = hasMin ? !isNaN(precio) && precio >= nMin : true;
      const matchMax = hasMax ? !isNaN(precio) && precio <= nMax : true;

      return matchNombre && matchTipo && matchMin && matchMax;
    });
  }, [productos, q, tipoId, minPrice, maxPrice]);

  const clearFilters = () => {
    setQ("");
    setTipoId("");
    setMinPrice("");
    setMaxPrice("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-pink-200 to-pink-500 py-6 px-4">
      <div className="max-w-6xl mx-auto bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl p-5">
        {/* Header + botón nuevo */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <h2 className="text-3xl font-extrabold text-pink-600">
              Catálogo de productos
            </h2>
            <p className="text-sm text-gray-600">
              Una variedad de productos de calidad 🛒
            </p>
          </div>

          {/* Solo NO CLIENTES pueden crear */}
          {!esCliente && (
            <Link
              to="/producto/nuevo"
              className="inline-flex items-center justify-center bg-pink-600 text-white px-4 py-2.5 rounded-xl hover:bg-pink-700 text-sm font-semibold shadow-md transition-colors duration-200"
            >
              + Nuevo producto
            </Link>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* ===== Barra de filtros ===== */}
        <div className="bg-pink-50 border border-pink-100 rounded-xl p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {/* Buscar por nombre */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wide">
                Buscar por nombre
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-pink-500" />
                <input
                  type="text"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Escribe el nombre…"
                  className="w-full border border-pink-200 rounded-lg pl-9 pr-3 py-2 text-sm focus:ring-2 focus:ring-pink-400 focus:border-pink-400 outline-none bg-white"
                />
              </div>
            </div>

            {/* Tipo (desde BD) */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wide">
                Tipo
              </label>
              <select
                value={tipoId}
                onChange={(e) => setTipoId(e.target.value)}
                className="w-full border border-pink-200 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-pink-400 focus:border-pink-400 outline-none"
              >
                <option value="">— Todos —</option>
                {tipos.map((t) => (
                  <option key={t.id ?? t.idTipo} value={t.id ?? t.idTipo}>
                    {t.tipo ?? t.nombre}
                  </option>
                ))}
              </select>
            </div>

            {/* Precio mínimo */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wide">
                Precio mín.
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="0.00"
                className="w-full border border-pink-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-pink-400 focus:border-pink-400 outline-none bg-white"
              />
            </div>

            {/* Precio máximo */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wide">
                Precio máx.
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="9999.99"
                className="w-full border border-pink-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-pink-400 focus:border-pink-400 outline-none bg-white"
              />
            </div>
          </div>

          {/* Botón limpiar + contador */}
          <div className="flex items-center justify-between mt-3">
            <span className="text-xs text-gray-600">
              {filtrados.length} resultado(s)
            </span>
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs bg-white hover:bg-pink-100 text-pink-700 px-3 py-1.5 rounded-lg border border-pink-200 font-medium transition"
            >
              Limpiar filtros
            </button>
          </div>
        </div>

        {/* ===== GRID de Cards ===== */}
        {filtrados && filtrados.length > 0 ? (
          <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {filtrados.map((p) => {
              const id = getId(p);
              const src = getImgSrc(p);
              const precio = Number.isFinite(+p?.precio)
                ? (+p.precio).toFixed(2)
                : p.precio;

              return (
                <div
                  key={id}
                  className="group bg-white rounded-2xl border border-pink-100 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-200 flex flex-col overflow-hidden"
                >
                  {/* Imagen + badges */}
                  <div className="relative h-40 bg-pink-50">
                    {src ? (
                      <img
                        src={src}
                        alt={p.nombre || `Producto ${id}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-xs text-gray-500">
                        <ImageOff className="w-6 h-6 mb-1 text-gray-400" />
                        Sin imagen
                      </div>
                    )}

                    {/* Tipo */}
                    <span className="absolute top-2 left-2 px-2 py-1 rounded-full bg-white/90 text-[10px] font-semibold text-pink-700 border border-pink-200">
                      {getTipoNombre(p)}
                    </span>

                    {/* Precio */}
                    <span className="absolute bottom-2 right-2 px-3 py-1 rounded-full bg-pink-600 text-white text-xs font-bold shadow-md">
                      ${precio}
                    </span>
                  </div>

                  {/* Info + acciones */}
                  <div className="p-4 flex-1 flex flex-col">
                    <h3 className="text-base font-bold text-gray-800 mb-1">
                      {p.nombre}
                    </h3>
                    <p className="text-xs text-gray-600 h-10 overflow-hidden">
                      {p.descripcion ?? "Sin descripción."}
                    </p>

                    <div className="mt-4 flex items-center justify-between">
                      {/* Solo mostrar acciones si NO es cliente */}
                      {!esCliente ? (
                        <>
                          <button
                            className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-pink-100 hover:bg-pink-200 text-pink-800 transition"
                            onClick={() => actualizaProducto(id)}
                            title="Editar"
                          >
                            <SquarePen className="w-4 h-4" />
                            Editar
                          </button>

                          <button
                            className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 transition"
                            onClick={() => eliminar(id)}
                            title="Eliminar"
                          >
                            <Trash2 className="w-4 h-4" />
                            Eliminar
                          </button>
                        </>
                      ) : (
                        <span className="text-[11px] text-gray-400 italic">
                         Productos de calidad
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-10 text-center text-gray-500 text-sm">
            {q || tipoId || minPrice || maxPrice
              ? "Sin resultados para tus filtros."
              : "No hay productos para mostrar."}
          </div>
        )}
      </div>
    </div>
  );
};

export default ListProductoComponent;
