import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import LoginPage from "./pages/Login_Page";

import Layout from "./components/layout/Layout";
import ControlAcceso from "./pages/ControlAcceso";
import ControlInventario from "./pages/ControlInventario";
import ControlFacturacion from "./pages/ControlFacturacion";
import Dashboard from "./pages/Dashboard";

const App = () => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const isAdmin = user?.rol === "admin";

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>

          <Route
            path="/dashboard"
            element={
              isAdmin ? <Dashboard /> : <Navigate to="/facturacion" />
            }
          />

          <Route
            path="/control-acceso"
            element={
              isAdmin ? <ControlAcceso /> : <Navigate to="/facturacion" />
            }
          />

          <Route
            path="/inventario"
            element={<ControlInventario />}
          />

          <Route
            path="/facturacion"
            element={<ControlFacturacion />}
          />

          <Route
            path="*"
            element={
              isAdmin
                ? <Navigate to="/dashboard" />
                : <Navigate to="/facturacion" />
            }
          />

        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
