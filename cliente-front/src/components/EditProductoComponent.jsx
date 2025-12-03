// src/assets/components/EditProductoComponent.jsx
import React, { useEffect, useState } from "react";
import {
  getProducto,
  updateProducto,
  subirImagenProducto,
  deleteImagenProducto,
} from "../Service/ProductoService";
import { listTipos } from "../Service/TipoService";
import { useParams, useNavigate, Link } from "react-router-dom";

const BACKEND_BASE = "http://localhost:8081"; // ajusta si tu API corre en otro host/puerto
const MAX_MB = 10;
const MAX_BYTES = MAX_MB * 1024 * 1024;

const EditProductoComponent = () => {
  const { id } = useParams(); // /producto/editar/:id
  const navigate = useNavigate();

  // Form
  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    precio: "",
    tipoId: "",
  });

  // Catálogos y estado UI
  const [tipos, setTipos] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  // Imagen: actual (del servidor) y archivo nuevo (local)
  const [serverImage, setServerImage] = useState(null); // URL lista para <img>
  const [file, setFile] = useState(null);               // File seleccionado
  const [preview, setPreview] = useState(null);         // URL.createObjectURL
  const [uploading, setUploading] = useState(false);
  const [deletingImg, setDeletingImg] = useState(false);

  // Helpers para mapear posibles nombres del back
  const getNombre = (p) => p?.nombre ?? p?.nombreProducto ?? "";
  const getDescripcion = (p) => p?.descripcion ?? p?.descripcionProducto ?? "";
  const getPrecio = (p) => (typeof p?.precio === "number" ? p.precio : p?.precio ?? "");
  const getTipoIdFromProducto = (p) =>
    p?.tipo?.id ?? p?.tipo?.idTipo ?? p?.idTipo ?? p?.tipoId ?? "";

  const getTipoId = (t) => t?.id ?? t?.idTipo;
  const getTipoNombre = (t) => t?.tipo ?? t?.nombre ?? "—";

  // URL de imagen desde producto (imagenUrl o fallback /uploads)
  const computeImgSrc = (p) =>
    p?.imagenUrl ? p.imagenUrl : p?.imagen ? `${BACKEND_BASE}/uploads/${p.imagen}` : null;

  // Cargar producto + tipos
  useEffect(() => {
    Promise.all([getProducto(id), listTipos()])
      .then(([prodRes, tiposRes]) => {
        const productoData = prodRes.data || {};
        const listaTipos = Array.isArray(tiposRes.data) ? tiposRes.data : tiposRes.data?.content ?? [];

        setTipos(listaTipos || []);
        setForm({
          nombre: getNombre(productoData),
          descripcion: getDescripcion(productoData),
          precio: getPrecio(productoData),
          tipoId: getTipoIdFromProducto(productoData),
        });
        setServerImage(computeImgSrc(productoData));
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error cargando producto / tipos:", err);
        setError("No se pudo cargar la información del producto.");
        setLoading(false);
      });
  }, [id]);

  // Manejo de inputs
  const onChange = (e) => {
    const { name, value } = e.target;
    if (name === "precio") {
      const limpio = value.replace(/[^0-9.]/g, "");
      setForm((f) => ({ ...f, precio: limpio }));
      return;
    }
    setForm((f) => ({ ...f, [name]: value }));
  };

  // Archivo imagen nuevo
  const onFileChange = (e) => {
    setError("");
    const f = e.target.files?.[0];
    if (!f) {
      setFile(null);
      setPreview(null);
      return;
    }
    if (!f.type?.toLowerCase().startsWith("image/")) {
      setError("Selecciona un archivo de imagen (jpg, png, webp, etc.)");
      e.target.value = "";
      return;
    }
    if (f.size > MAX_BYTES) {
      setError(`La imagen supera ${MAX_MB} MB.`);
      e.target.value = "";
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const removeLocalFile = () => {
    setFile(null);
    setPreview(null);
  };

  const eliminarImagenServidor = async () => {
    if (!serverImage) return;
    const ok = window.confirm("¿Eliminar la imagen actual?");
    if (!ok) return;
    setDeletingImg(true);
    try {
      await deleteImagenProducto(id);
      setServerImage(null);
      // si había un nuevo archivo seleccionado, lo dejamos intacto
    } catch (err) {
      console.error(err);
      setError("No se pudo eliminar la imagen.");
    } finally {
      setDeletingImg(false);
    }
  };

  // Validaciones simples
  const validar = () => {
    if (!form.nombre.trim()) return "El nombre es obligatorio.";
    if (!form.precio || isNaN(Number(form.precio)) || Number(form.precio) <= 0)
      return "El precio debe ser un número mayor a 0.";
    if (!form.tipoId) return "Selecciona un tipo.";
    return "";
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const msg = validar();
    if (msg) {
      setError(msg);
      return;
    }

    const payload = {
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim(),
      precio: Number(form.precio),
      // Ajusta a { idTipo } si tu back lo requiere así
      tipo: { id: Number(form.tipoId) },
    };

    try {
      setSaving(true);
      await updateProducto(id, payload);

      // Si hay archivo nuevo, súbelo
      if (file) {
        try {
          setUploading(true);
          await subirImagenProducto(id, file);
        } catch (upErr) {
          console.error(upErr);
          // No bloqueamos la actualización básica
          setError("El producto se actualizó, pero no se pudo subir la imagen.");
        } finally {
          setUploading(false);
        }
      }

      navigate("/productos", {
        state: { type: "success", msg: "Producto actualizado con éxito ✅" },
      });
    } catch (err) {
      console.error("Error al actualizar:", err);
      setError("No se pudo actualizar el producto ❌");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-pink-200 via-pink-300 to-pink-400">
        <div className="text-pink-800 font-semibold text-lg">Cargando producto...</div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-pink-200 via-pink-300 to-pink-400">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <h2 className="text-3xl font-bold text-pink-700">Editar Producto</h2>
          <Link to="/productos" className="text-pink-600 text-sm font-medium hover:underline">
            ← Volver
          </Link>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-100 text-red-700 border border-red-400 px-3 py-2 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-5">
          {/* Nombre */}
          <div>
            <label htmlFor="nombre" className="block text-sm font-semibold text-gray-700 mb-1">
              Nombre
            </label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              value={form.nombre}
              onChange={onChange}
              required
              className="w-full rounded-xl border border-gray-300 px-3 py-2 shadow-sm focus:border-pink-500 focus:ring focus:ring-pink-200"
              placeholder="Ej. Enchiladas rojas"
            />
          </div>

          {/* Descripción */}
          <div>
            <label htmlFor="descripcion" className="block text-sm font-semibold text-gray-700 mb-1">
              Descripción
            </label>
            <textarea
              id="descripcion"
              name="descripcion"
              rows={3}
              value={form.descripcion}
              onChange={onChange}
              className="w-full rounded-xl border border-gray-300 px-3 py-2 shadow-sm focus:border-pink-500 focus:ring focus:ring-pink-200"
              placeholder="Breve descripción del platillo..."
            />
          </div>

          {/* Precio */}
          <div>
            <label htmlFor="precio" className="block text-sm font-semibold text-gray-700 mb-1">
              Precio
            </label>
            <input
              type="text"
              id="precio"
              name="precio"
              value={form.precio}
              onChange={onChange}
              required
              className="w-full rounded-xl border border-gray-300 px-3 py-2 shadow-sm focus:border-pink-500 focus:ring focus:ring-pink-200"
              placeholder="Ej. 95.00"
            />
            <p className="text-xs text-gray-500 mt-1">Solo números. Ejemplo: 120 o 120.50</p>
          </div>

          {/* Tipo */}
          <div>
            <label htmlFor="tipoId" className="block text-sm font-semibold text-gray-700 mb-1">
              Tipo
            </label>
            <select
              id="tipoId"
              name="tipoId"
              value={form.tipoId}
              onChange={onChange}
              required
              className="w-full rounded-xl border border-gray-300 px-3 py-2 shadow-sm bg-white focus:border-pink-500 focus:ring focus:ring-pink-200"
            >
              <option value="">— Selecciona un tipo —</option>
              {tipos.map((t) => (
                <option key={getTipoId(t)} value={getTipoId(t)}>
                  {getTipoNombre(t)}
                </option>
              ))}
            </select>
          </div>

          {/* Imagen */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Imagen del producto (opcional)
            </label>

            {/* Imagen actual o preview */}
            {(preview || serverImage) && (
              <div className="mb-3 relative">
                <img
                  src={preview || serverImage}
                  alt="Imagen del producto"
                  className="w-full h-48 object-cover rounded-lg border"
                  onError={(e) => (e.currentTarget.style.visibility = "hidden")}
                />
                {/* Acciones sobre imagen */}
                <div className="mt-2 flex gap-2">
                  {preview ? (
                    <button
                      type="button"
                      onClick={removeLocalFile}
                      className="px-3 py-1 text-xs rounded-md bg-gray-100 hover:bg-gray-200 text-gray-700"
                    >
                      Quitar archivo
                    </button>
                  ) : serverImage ? (
                    <button
                      type="button"
                      disabled={deletingImg}
                      onClick={eliminarImagenServidor}
                      className="px-3 py-1 text-xs rounded-md bg-red-100 hover:bg-red-200 text-red-700 disabled:opacity-60"
                    >
                      {deletingImg ? "Eliminando..." : "Eliminar imagen actual"}
                    </button>
                  ) : null}
                </div>
              </div>
            )}

            {/* Selector de archivo */}
            <input
              type="file"
              accept="image/*"
              onChange={onFileChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-white focus:ring-2 focus:ring-pink-400 outline-none"
            />
            <p className="text-xs text-gray-500 mt-1">Máx. {MAX_MB}MB. JPG, PNG, WEBP…</p>
          </div>

          {/* Botones */}
          <div className="flex flex-col gap-3 pt-4">
            <button
              type="submit"
              disabled={saving || uploading}
              className="w-full bg-pink-600 text-white font-semibold py-3 rounded-xl shadow-lg hover:bg-pink-700 hover:shadow-xl transition-all duration-300 disabled:opacity-60"
            >
              {saving
                ? "Guardando..."
                : uploading
                ? "Subiendo imagen..."
                : "Guardar Cambios"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/productos")}
              className="w-full bg-gray-100 text-gray-800 font-semibold py-3 rounded-xl shadow hover:bg-gray-200 transition-all duration-300"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProductoComponent;
