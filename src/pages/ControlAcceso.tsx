import { Pencil, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { AuthService } from "../services/authService";
import type { User } from "../types/auth.types";

import CreateUserWizard from "../components/User/CreateUser";
import EditUserForm from "../components/User/EditUser";

const ControlAcceso = () => {
  const { user } = useAuth();

  const [usuarios, setUsuarios] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const [showCreate, setShowCreate] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);

  const fetchUsuarios = async () => {
    try {
      const data = await AuthService.getUsuarios();
      setUsuarios(data);
    } catch (error) {
      console.error("Error cargando usuarios:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsuarios();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm("¿Seguro que deseas eliminar este usuario?")) return;

    try {
      await AuthService.deleteUsuario(id);
      await fetchUsuarios();
    } catch (error) {
      console.error("Error eliminando usuario:", error);
    }
  };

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

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <p className="text-gray-500">
          Gestiona los permisos y roles de tus empleados
        </p>

        {user?.rol === "admin" && (
          <button
            onClick={() => setShowCreate(true)}
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg shadow transition"
          >
            + Crear nuevo usuario
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow p-6 overflow-x-auto">
        {loading ? (
          <p className="text-gray-500">Cargando usuarios...</p>
        ) : (
          <table className="w-full text-left min-w-[600px]">
            <thead>
              <tr className="text-gray-500 text-sm border-b">
                <th className="py-2">Nombre</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody className="text-gray-700">
              {usuarios.map((usuario) => (
                <tr
                  key={usuario.id}
                  className="border-b hover:bg-gray-50 transition"
                >
                  <td className="py-3 font-medium">
                    {usuario.nombre}
                  </td>

                  <td className="text-sm text-gray-500">
                    {usuario.correo}
                  </td>

                  <td>
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
                        usuario.rol === "admin"
                          ? "bg-blue-100 text-blue-600"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {usuario.rol}
                    </span>
                  </td>

                  <td>
                    <span className="text-green-600 font-medium">
                      ● Activo
                    </span>
                  </td>

                  <td className="space-x-3">
                    {user?.rol === "admin" && (
                      <>
                        <button
                          onClick={() => setEditUser(usuario)}
                          className="text-gray-400 hover:text-blue-600 transition"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => handleDelete(usuario.id)}
                          className="text-gray-400 hover:text-red-500 transition"
                        >
                          <Trash2 size={16} />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showCreate && (
        <CreateUserWizard
          onClose={() => setShowCreate(false)}
          onSuccess={() => {
            setShowCreate(false);
            fetchUsuarios();
          }}
        />
      )}
      
      {editUser && (
        <EditUserForm
          userId={editUser.id}
          onClose={() => setEditUser(null)}
          onSuccess={() => {
            setEditUser(null);
            fetchUsuarios();
          }}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="font-semibold text-lg mb-2">Admin</h3>
          <p className="text-gray-500 text-sm">
            Acceso total al sistema.
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="font-semibold text-lg mb-2">Usuario</h3>
          <p className="text-gray-500 text-sm">
            Acceso limitado a inventario y facturación.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ControlAcceso;
