import { NavLink } from "react-router-dom";
import {
  Leaf,
  LayoutDashboard,
  Boxes,
  FileText,
  ShieldCheck,
  LogOut,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const Sidebar = () => {
  const { user, logout } = useAuth();

  const baseLink =
    "flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-green-100 hover:text-green-600 transition-all duration-200";

  const activeLink =
    "bg-green-100 text-green-600 font-semibold shadow-sm";

  return (
    <aside className="w-64 h-screen bg-white border-r border-gray-200 flex flex-col justify-between p-6">

      <div>
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-green-500 p-2 rounded-xl shadow">
            <Leaf size={18} className="text-white" />
          </div>
          <span className="text-lg font-bold text-gray-800">
            ERP Plantas
          </span>
        </div>

        <nav className="flex flex-col gap-2">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `${baseLink} ${isActive ? activeLink : ""}`
            }
          >
            <LayoutDashboard size={18} />
            Dashboard
          </NavLink>

          <NavLink
            to="/inventario"
            className={({ isActive }) =>
              `${baseLink} ${isActive ? activeLink : ""}`
            }
          >
            <Boxes size={18} />
            Inventario
          </NavLink>

          <NavLink
            to="/facturacion"
            className={({ isActive }) =>
              `${baseLink} ${isActive ? activeLink : ""}`
            }
          >
            <FileText size={18} />
            Facturación
          </NavLink>

          <NavLink
            to="/control-acceso"
            className={({ isActive }) =>
              `${baseLink} ${isActive ? activeLink : ""}`
            }
          >
            <ShieldCheck size={18} />
            Control de Acceso
          </NavLink>
        </nav>
      </div>

      {user && (
        <div className="border-t border-gray-200 pt-4">
          <div className="mb-3">
            <p className="text-sm font-semibold text-gray-800">
              {user.nombre}
            </p>
            <p className="text-xs text-gray-500 capitalize">
              {user.rol}
            </p>
          </div>

          <button
            onClick={logout}
            className="flex items-center gap-2 text-sm text-red-500 hover:text-red-600 transition"
          >
            <LogOut size={16} />
            Cerrar sesión
          </button>
        </div>
      )}

    </aside>
  );
};

export default Sidebar;
