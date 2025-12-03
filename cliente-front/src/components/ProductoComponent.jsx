import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { listTipos } from "../Service/TipoService";
import { createProducto, subirImagenProducto } from "../Service/ProductoService";

const MAX_MB = 10; // debe coincidir con tu backend
const MAX_BYTES = MAX_MB * 1024 * 1024;

const ProductoComponent = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    precio: "",
    tipoId: "",
  });
  const [tipos, setTipos] = useState([]);
  const [error, setError] = useState("");     // errores generales
  const [busy, setBusy] = useState(false);    // guardando producto
  const [uploading, setUploading] = useState(false); // subiendo imagen

  // ⬇️ estado para imagen
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    listTipos()
      .then((res) => {
        const rows = Array.isArray(res.data) ? res.data : res.data?.content ?? [];
        setTipos(rows || []);
      })
      .catch(() => setError("No se pudieron cargar los tipos de producto"));
  }, []);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  // ⬇️ Manejar archivo (validación ligera)
  const onFileChange = (e) => {
    setError("");
    const f = e.target.files?.[0];
    if (!f) {
      setFile(null);
      setPreview(null);
      return;
    }

    if (!f.type?.toLowerCase().startsWith("image/")) {
      setError("Selecciona un archivo de imagen válido (jpg, png, webp, etc.)");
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

  const removeFile = () => {
    setFile(null);
    setPreview(null);
  };

  // Validación mínima (mantengo tu estilo)
  function validaForm() {
    if (!form.descripcion.trim()) {
      setError("La descripción es requerida");
      return false;
    }
    if (!form.nombre.trim()) {
      setError("El nombre es requerido");
      return false;
    }
    if (!form.tipoId) {
      setError("Selecciona un tipo de producto");
      return false;
    }
    if (!form.precio || isNaN(parseFloat(form.precio))) {
      setError("Precio inválido");
      return false;
    }
    setError("");
    return true;
  }

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validaForm()) return;

    setBusy(true);
    try {
      const payload = {
        nombre: form.nombre,
        descripcion: form.descripcion,
        precio: parseFloat(form.precio),
        // Usa el que ya tienes en backend (id o idTipo). Si tu backend espera idTipo, cambia aquí.
        tipo: { id: Number(form.tipoId) },
      };

      // 1) Crear producto
      const res = await createProducto(payload);
      const newId =
        res?.data?.id_producto ?? res?.data?.id ?? res?.data?.idProducto;

      // 2) Si hay archivo, subir imagen
      if (file && newId) {
        try {
          setUploading(true);
          await subirImagenProducto(newId, file);
        } catch (upErr) {
          console.error(upErr);
          // Si falla la imagen, no bloqueamos la creación
          setError(
            upErr?.response?.data?.message ||
              "El producto se creó, pero no se pudo subir la imagen."
          );
        } finally {
          setUploading(false);
        }
      }

      // 3) Navegar con mensaje (opcional)
      navigate("/productos", {
        state: { type: "success", msg: `Producto "${form.nombre}" creado.` },
      });
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || "No se pudo guardar el producto");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-pink-200 to-pink-500 p-6">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-lg">
        <h2 className="text-3xl font-bold text-pink-600 mb-6 text-center">
          Nuevo Producto
        </h2>

        {error && (
          <div className="mb-4 text-red-600 bg-red-100 px-4 py-2 rounded-md text-sm">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre
            </label>
            <input
              type="text"
              name="nombre"
              value={form.nombre}
              onChange={onChange}
              required
              minLength={3}
              maxLength={120}
              placeholder="Ej. Tacos"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-pink-400 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Precio
            </label>
            <input
              type="number"
              name="precio"
              step="0.01"
              min="0"
              value={form.precio}
              onChange={onChange}
              required
              placeholder="Ej. 150.00"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-pink-400 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descripción
            </label>
            <textarea
              name="descripcion"
              rows="2"
              value={form.descripcion}
              onChange={onChange}
              placeholder="Ej. Orden de tres"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-pink-400 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tipo de Producto
            </label>
            <select
              name="tipoId"
              value={form.tipoId}
              onChange={onChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-white focus:ring-2 focus:ring-pink-400 outline-none"
            >
              <option value="">— Selecciona un tipo —</option>
              {tipos.map((t) => (
                <option key={t.id ?? t.idTipo} value={t.id ?? t.idTipo}>
                  {t.tipo ?? t.nombre}
                </option>
              ))}
            </select>
          </div>

          {/* ⬇️ Campo de imagen con preview */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Imagen (opcional)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={onFileChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-white focus:ring-2 focus:ring-pink-400 outline-none"
            />
            {preview && (
              <div className="mt-3 relative">
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full h-48 object-cover rounded-lg border"
                />
                <button
                  type="button"
                  onClick={removeFile}
                  className="absolute top-2 right-2 bg-white/80 hover:bg-white text-red-600 text-xs font-semibold px-2 py-1 rounded-md"
                >
                  Quitar
                </button>
              </div>
            )}
            <p className="text-xs text-gray-500 mt-1">
              Máx. {MAX_MB}MB. Formatos comunes: JPG, PNG, WEBP.
            </p>
          </div>

          <div className="flex justify-center space-x-4 pt-4">
            <button
              type="submit"
              disabled={busy || uploading}
              className={`${
                busy || uploading ? "opacity-70 cursor-not-allowed" : ""
              } bg-pink-600 hover:bg-pink-700 text-white font-semibold px-6 py-2 rounded-lg shadow-md transition`}
            >
              {busy
                ? "Guardando..."
                : uploading
                ? "Subiendo imagen..."
                : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductoComponent;
