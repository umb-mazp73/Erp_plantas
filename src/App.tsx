import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import LoginPage from "./pages/Login_Page";

import Layout from "./components/layout/Layout";
import ControlAcceso from "./pages/ControlAcceso";
import ControlInventario from "./pages/ControlInventario";
import ControlFacturacion from "./pages/ControlFacturacion";
import Dashboard from "./pages/Dashboard"

const App = () => {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/control-acceso" element={<ControlAcceso />} />
          <Route path="/inventario" element={<ControlInventario />} />
          <Route path="/facturacion" element={<ControlFacturacion />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;