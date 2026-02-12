import { Pencil, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const ControlAcceso = () => {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="text-center mt-10 text-red-500 font-semibold">
        Debes iniciar sesión para acceder.
      </div>
    );
  }

  if (user.rol !== "admin") {
    return (
      <div className="text-center mt-10 text-red-500 font-semibold">
        No tienes permisos para acceder a esta sección.
      </div>
    );
  }

  return (
    <div className="p-6">

      <div className="mb-6">
        <p className="text-xs text-gray-400">
          ERP / <span className="text-gray-600">Control de Acceso</span>
        </p>
        <h1 className="text-xl font-semibold mt-1">
          Control de Acceso
        </h1>
      </div>

      <div className="flex justify-between items-center mb-6">
        <div>
          <p className="text-gray-500">
            Gestiona los permisos y roles de tus empleados
          </p>
        </div>

        <button className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg shadow">
          + Crear nuevo usuario
        </button>
      </div>

      <div className="bg-white rounded-xl shadow p-6">
        <div className="mb-4">
          <input
            type="text"
            placeholder="Buscar por nombre o correo..."
            className="w-full border border-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
          />
        </div>

        <table className="w-full text-left">
          <thead>
            <tr className="text-gray-500 text-sm border-b">
              <th className="py-2">Nombre</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody className="text-gray-700">
            <tr className="border-b hover:bg-gray-50">
              <td className="py-3">
                <div className="font-medium">
                  {user.nombre}
                </div>
                <div className="text-sm text-gray-400">
                  {user.correo}
                </div>
              </td>

              <td>
                <span
                  className={`px-3 py-1 rounded-full text-sm ${user.rol === "admin"
                      ? "bg-blue-100 text-blue-600"
                      : "bg-gray-100 text-gray-600"
                    }`}
                >
                  {user.rol}
                </span>
              </td>

              <td>
                <span className="text-green-600 font-medium">
                  ● Activo
                </span>
              </td>

              <td className="space-x-3">
                <button className="text-gray-400 hover:text-blue-600 transition">
                  <Pencil size={16} />
                </button>

                <button className="text-gray-400 hover:text-red-500 transition">
                  <Trash2 size={16} />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-2 gap-6 mt-8">
        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="font-semibold text-lg mb-2">Admin</h3>
          <p className="text-gray-500 text-sm">
            Acceso total al sistema.
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="font-semibold text-lg mb-2">Usuario</h3>
          <p className="text-gray-500 text-sm">
            Acceso limitado al sistema.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ControlAcceso;
