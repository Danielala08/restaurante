// src/assets/components/TicketVentaComponent.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getVentaById } from "../Service/VentaService";
import { listProductos } from "../Service/ProductoService";
import { listClientes } from "../Service/ClienteService";

const num = (v) => (Number.isFinite(+v) ? +v : 0);
const money = (v) => num(v).toFixed(2);

// ------- helpers de normalización -------
const getProdIdFromItem = (it) =>
  it?.idProducto ?? it?.productoId ?? it?.producto?.id_producto ?? it?.producto?.id ?? it?.id;

const getClienteIdFromVenta = (v) =>
  v?.idCliente ?? v?.clienteId ?? v?.cliente?.id ?? v?.cliente?.idCliente;

const getFechaVenta = (v) => v?.fecha ?? v?.fechaVenta ?? "";
const getFolioVenta = (v, idFallback) => v?.folio ?? v?.id ?? v?.idVenta ?? idFallback;

const TicketVentaComponent = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [venta, setVenta] = useState(null);
  const [prodMap, setProdMap] = useState({});
  const [cliMap, setCliMap] = useState({});
  const [error, setError] = useState("");

  // Cargar venta + catálogos
  useEffect(() => {
    Promise.all([getVentaById(id), listProductos(), listClientes()])
      .then(([ventaRes, prodRes, cliRes]) => {
        setVenta(ventaRes.data || {});

        const prows = Array.isArray(prodRes.data) ? prodRes.data : prodRes.data?.content ?? [];
        const pmap = {};
        prows.forEach((p) => {
          const pid = p?.id_producto ?? p?.id ?? p?.idProducto;
          if (pid != null) pmap[pid] = p; // p.nombre, p.precio
        });
        setProdMap(pmap);

        const crows = Array.isArray(cliRes.data) ? cliRes.data : cliRes.data?.content ?? [];
        const cmap = {};
        crows.forEach((c) => {
          const cid = c?.id ?? c?.idCliente ?? c?.clienteId;
          const nombre = c?.nombre ?? c?.nombreCliente ?? `Cliente ${cid ?? ""}`;
          if (cid != null) cmap[cid] = nombre;
        });
        setCliMap(cmap);
      })
      .catch((e) => {
        console.error(e);
        setError("No se pudo cargar la venta o catálogos.");
      });
  }, [id]);

  // Items con nombre y precio desde catálogo si el detalle no trae precioUnitario
  const items = useMemo(() => {
    const raw = venta?.items ?? venta?.detalles ?? venta?.detalle ?? venta?.lineas ?? [];
    return (raw || []).map((it) => {
      const idProd = getProdIdFromItem(it);
      const p = prodMap[idProd] || {};
      const nombre =
        it?.nombreProducto ?? it?.producto?.nombre ?? p?.nombre ?? `Producto ${idProd ?? ""}`;
      const cantidad = num(it?.cantidad ?? it?.qty ?? it?.cant ?? 1);
      const unitario = num(it?.precioUnitario ?? it?.precio ?? it?.unitPrice ?? p?.precio ?? 0);
      return {
        idProducto: idProd,
        nombre,
        cantidad,
        unitario,
        subtotal: cantidad * unitario,
      };
    });
  }, [venta, prodMap]);

  // Totales (respeta total del back si viene; si no, calcula con IVA 16%)
  const totales = useMemo(() => {
    const sum = items.reduce((a, b) => a + b.subtotal, 0);
    const totalApi = num(venta?.total ?? venta?.montoTotal);
    if (totalApi > 0) {
      const sub = totalApi / 1.16;
      return { subtotal: sub, iva: totalApi - sub, total: totalApi };
    }
    const iva = sum * 0.16;
    return { subtotal: sum, iva, total: sum + iva };
  }, [items, venta]);

  // auto print cuando haya datos
  useEffect(() => {
    if (!venta || !items.length) return;
    const t = setTimeout(() => window.print(), 500);
    return () => clearTimeout(t);
  }, [venta, items.length]);

  const goBack = () => {
    try {
      if (window.opener && !window.opener.closed) {
        window.close();
        return;
      }
    } catch (_) {}
    if (window.history.length > 1) window.history.back();
    else navigate("/venta");
  };

  if (error) return <div className="p-6 text-center text-red-600">{error}</div>;
  if (!venta) return <div className="p-6 text-center text-gray-600">Cargando ticket…</div>;

  const fecha = getFechaVenta(venta);
  const folio = getFolioVenta(venta, id);
  const idCliente = getClienteIdFromVenta(venta);
  const clienteNombre =
    venta?.cliente?.nombre ??
    venta?.nombreCliente ??
    (idCliente != null ? cliMap[idCliente] : null) ??
    (idCliente != null ? `Cliente ${idCliente}` : "Público general");
  
  return (
    <div style={{ display: "flex", justifyContent: "center", background: "#f7f7f7" }}>
      <div
        style={{
          width: "80mm",
          background: "#fff",
          padding: "12px",
          fontFamily: "monospace",
          fontSize: "12px",
          color: "#111",
        }}
      >
        {/* Barra superior (NO se imprime) */}
        <div className="no-print" style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
          <button
            onClick={goBack}
            style={{
              padding: "6px 10px",
              background: "#f3e1ea",
              color: "#b3126e",
              borderRadius: "6px",
              border: "none",
              cursor: "pointer",
              fontWeight: 600,
            }}
            title="Volver a Ventas"
          >
            ← Volver a Ventas
          </button>

          <button
            onClick={() => window.print()}
            style={{
              padding: "6px 10px",
              background: "#ef8fb5",
              color: "#fff",
              borderRadius: "6px",
              border: "none",
              cursor: "pointer",
              fontWeight: 600,
            }}
            title="Imprimir / Guardar PDF"
          >
            Imprimir / PDF
          </button>
        </div>

        {/* Encabezado del ticket */}
        <div style={{ textAlign: "center", marginBottom: "8px" }}>
          <div style={{ fontWeight: "700", fontSize: "14px" }}>FONDA</div>
          <div>2 Peter Street</div>
          <div>London UK</div>
          <div>W1F 0AA</div>
          <div>Tel. 0207 437 0493</div>
          <div style={{ marginTop: "6px" }}>------------------------------</div>
        </div>

        {/* Meta */}
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
          <div>Fecha:</div>
          <div>{fecha}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
          <div>Folio:</div>
          <div>{folio}</div>
        </div>
      
        <div style={{ marginBottom: "8px" }}>Cliente: {clienteNombre}</div>
        <div style={{ marginBottom: "6px" }}>------------------------------</div>

        {/* Detalle */}
        {items.map((it, idx) => (
          <div key={idx} style={{ marginBottom: "6px" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div style={{ maxWidth: "60mm", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {it.nombre}
              </div>
              <div>${money(it.subtotal)}</div>
            </div>
            <div style={{ color: "#555" }}>
              {it.cantidad} x ${money(it.unitario)}
            </div>
          </div>
        ))}

        <div style={{ marginTop: "6px" }}>------------------------------</div>

        {/* Totales */}
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div>Subtotal</div>
          <div>${money(totales.subtotal)}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div>IVA 16%</div>
          <div>${money(totales.iva)}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "700", marginTop: "6px" }}>
          <div>TOTAL</div>
          <div>${money(totales.total)}</div>
        </div>

        <div style={{ marginTop: "10px", textAlign: "center" }}>¡Gracias por su compra!</div>

        {/* Ocultar .no-print al imprimir */}
        <style>{`
  @media print {
    /* Oculta botones y cualquier contenedor marcado como no-imprimible */
    .no-print { display: none !important; }

    /* Fuerza ocultar shells comunes del layout */
    aside,
    nav,
    header,
    .sidebar,
    .Sidebar,
    .app-sidebar,
    .topbar,
    .Topbar,
    .app-header,
    .logo,
    .brand,
    .Brand,
    .SidebarHeader { 
      display: none !important; 
    }

    /* Contenido a ancho completo y sin fondos en impresión */
    html, body { background: #fff !important; }
    main, .content, #content, #root { 
      margin: 0 !important; 
      padding: 0 !important; 
      width: 100% !important; 
    }

    /* Márgenes del PDF (ajusta si lo necesitas) */
    @page { margin: 6mm; }
  }
`}</style>

      </div>
    </div>
  );
};

export default TicketVentaComponent;
