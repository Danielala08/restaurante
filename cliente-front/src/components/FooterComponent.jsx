// src/components/FooterComponent.jsx
import React from "react";

export const FooterComponent = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 py-3 w-full mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-center items-center">
          <p className="text-sm text-center">
            &copy; {new Date().getFullYear()} Mi Empresa. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
};
