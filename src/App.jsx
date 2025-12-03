// src/App.jsx
import { useState } from "react";
import "./App.css";

import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";

import { HeaderComponent } from "./components/HeaderComponent";
import { FooterComponent } from "./components/FooterComponent";

import { ListClientComponents } from "./components/ListClientComponents";
import ClienteComponent from "./components/ClienteComponent";

import ListProductoComponent from "./components/ListProductoComponent";
import ProductoComponent from "./components/ProductoComponent";
import EditProductoComponent from "./components/EditProductoComponent";

import ListTipoProductoComponent from "./components/ListTipoProductoComponent";
import TipoProductoComponent from "./components/TipoProductoComponent";
import EditTipoProductoComponent from "./components/EditTipoProductoComponent";

import ListVentaComponent from "./components/ListVentaComponent";
import CreateVentaComponent from "./components/CreateVentaComponent";
import { EditVentaComponent } from "./components/EditVentaComponent";
import TicketVentaComponent from "./components/TicketVentaComponent";

import ListMesaComponent from "./components/ListMesaComponent";
import CreateMesaComponent from "./components/CrateMesaComponent";
import EditMesaComponent from "./components/EditMesaComponent";

import ListEmpleadoComponent from "./components/ListEmpleadoComponent";
import CreateEmpleadoComponent from "./components/CreateEmpleadoComponent";
import EditEmpleadoComponent from "./components/EditEmpleadoComponent";

import ListReservaComponent from "./components/ListReservaComponent";
import CreateReservaComponent from "./components/CreateReservaComponent";
import EditReservaComponent from "./components/EditReservaComponent";

import LoginComponent from "./components/LoginComponent";
import AccesoDenegado from "./components/AccesoDenegado";

// 🔐 NUEVO
import RequireAuth from "./components/RequireAuth";

function App() {
  const [count, setCount] = useState(0);

  return (
    <BrowserRouter>
      {/* Header ya se encarga de ocultarse en / y /login */}
      <HeaderComponent>
        <Routes>
          {/* ===== RUTAS PÚBLICAS ===== */}
          <Route path="/" element={<LoginComponent />} />
          <Route path="/login" element={<LoginComponent />} />
          <Route path="/cliente/nuevo" element={<ClienteComponent />} />
          <Route path="/acceso-denegado" element={<AccesoDenegado />} />

          {/* ===== CLIENTES (CAJERO, SUPERVISOR, ADMINISTRADOR) ===== */}
          <Route
            element={
              <RequireAuth
                allowedRoles={["CAJERO", "SUPERVISOR", "ADMINISTRADOR"]}
              />
            }
          >
            <Route path="/cliente" element={<ListClientComponents />} />
            
            <Route path="/cliente/editar/:id" element={<ClienteComponent />} />
          </Route>

          {/* ===== PRODUCTOS ===== */}

          {/* Catálogo visible también para CLIENTE */}
          <Route
            element={
              <RequireAuth
                allowedRoles={[
                  "CLIENTE",
                  "CAJERO",
                  "SUPERVISOR",
                  "ADMINISTRADOR",
                  "MESERO"
                ]}
              />
            }
          >
            <Route path="/productos" element={<ListProductoComponent />} />
          </Route>

          {/* Crear/editar producto + tipos: solo SUPERVISOR y ADMINISTRADOR */}
          <Route
            element={
              <RequireAuth allowedRoles={["SUPERVISOR", "ADMINISTRADOR"]} />
            }
          >
            {/* Productos */}
            <Route path="/producto/nuevo" element={<ProductoComponent />} />
            <Route
              path="/producto/editar/:id"
              element={<EditProductoComponent />}
            />
            {/* Tipos */}
            <Route
              path="/tipos"
              element={<ListTipoProductoComponent />}
            />
            <Route path="/tipo/nuevo" element={<TipoProductoComponent />} />
            <Route
              path="/tipo/editar/:id"
              element={<EditTipoProductoComponent />}
            />
          </Route>

          {/* ===== VENTAS ===== */}

          {/* Ver lista de ventas y ticket: MESERO, CAJERO, ADMINISTRADOR */}
          <Route
            element={
              <RequireAuth
                allowedRoles={["MESERO", "CAJERO", "ADMINISTRADOR"]}
              />
            }
          >
            <Route path="/venta" element={<ListVentaComponent />} />
            <Route
              path="/venta/ticket/:id"
              element={<TicketVentaComponent />}
            />
          </Route>

          {/* Crear/editar venta: CAJERO, ADMINISTRADOR */}
          <Route
            element={
              <RequireAuth allowedRoles={["CAJERO", "ADMINISTRADOR", "MESERO"]} />
            }
          >
            <Route path="/venta/nueva" element={<CreateVentaComponent />} />
            <Route
              path="/venta/editar/:id"
              element={<EditVentaComponent />}
            />
          </Route>

          {/* ===== MESAS (solo ADMINISTRADOR) ===== */}
          <Route
            element={<RequireAuth allowedRoles={["ADMINISTRADOR"]} />}
          >
            <Route path="/mesa" element={<ListMesaComponent />} />
            <Route path="/mesa/nueva" element={<CreateMesaComponent />} />
            <Route
              path="/mesa/editar/:id"
              element={<EditMesaComponent />}
            />
          </Route>

          {/* ===== EMPLEADOS (SUPERVISOR, ADMINISTRADOR) ===== */}
          <Route
            element={
              <RequireAuth allowedRoles={["SUPERVISOR", "ADMINISTRADOR"]} />
            }
          >
            <Route path="/empleado" element={<ListEmpleadoComponent />} />
            <Route
              path="/empleado/nuevo"
              element={<CreateEmpleadoComponent />}
            />
            <Route
              path="/empleado/editar/:id"
              element={<EditEmpleadoComponent />}
            />
          </Route>

          {/* ===== RESERVAS ===== */}

          {/* Lista y nueva: CLIENTE, CAJERO, ADMINISTRADOR */}
          <Route
            element={
              <RequireAuth
                allowedRoles={["CLIENTE", "CAJERO", "ADMINISTRADOR"]}
              />
            }
          >
            <Route path="/reserva" element={<ListReservaComponent />} />
            <Route path="/reserva/nueva" element={<CreateReservaComponent />} />
          </Route>

          {/* Editar reserva: solo CAJERO y ADMINISTRADOR */}
          <Route
            element={
              <RequireAuth allowedRoles={["CAJERO", "ADMINISTRADOR"]} />
            }
          >
            <Route
              path="/reserva/editar/:id"
              element={<EditReservaComponent />}
            />
          </Route>

          {/* ===== CUALQUIER OTRA RUTA -> LOGIN ===== */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>

        <FooterComponent />
      </HeaderComponent>
    </BrowserRouter>
  );
}

export default App;
