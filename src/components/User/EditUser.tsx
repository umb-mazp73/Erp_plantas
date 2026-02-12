import { useEffect, useState } from "react";
import {
  User,
  Mail,
  Lock,
  Shield,
  X,
  Save,
  Eye,
  EyeOff,
} from "lucide-react";
import { AuthService } from "../../services/authService";

type FormData = {
  id: number;
  nombre: string;
  correo: string;
  contrasena: string;
  confirmarContrasena: string;
  rol: string;
};

interface Props {
  userId: number;
  onClose: () => void;
  onSuccess: () => void;
}

const EditUserForm = ({ userId, onClose, onSuccess }: Props) => {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState<FormData>({
    id: userId,
    nombre: "",
    correo: "",
    contrasena: "",
    confirmarContrasena: "",
    rol: "usuario",
  });

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const user = await AuthService.getUsuarioById(userId);
        setForm({
          id: user.id,
          nombre: user.nombre,
          correo: user.correo,
          contrasena: "",
          confirmarContrasena: "",
          rol: user.rol,
        });
      } catch (error: any) {
        alert(error.message || "Error al cargar usuario");
      }
    };

    fetchUser();
  }, [userId]);

  const handleChange = (field: keyof FormData, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!form.id || !form.nombre || !form.correo || !form.rol) {
      alert("ID, nombre, correo y rol son obligatorios");
      return false;
    }

    if (form.contrasena || form.confirmarContrasena) {
      if (form.contrasena !== form.confirmarContrasena) {
        alert("Las contraseñas no coinciden");
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);

      const payload: any = {
        id: form.id,
        nombre: form.nombre,
        correo: form.correo,
        rol: form.rol,
      };

      if (form.contrasena) {
        payload.contrasena = form.contrasena;
      }

      await AuthService.updateUsuario(userId, payload);

      alert("Usuario actualizado correctamente");
      onSuccess();
      onClose();
    } catch (error: any) {
      alert(error.message || "Error al actualizar usuario");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="max-w-2xl w-full bg-white p-8 rounded-2xl shadow-xl relative">

        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-red-500"
        >
          <X size={20} />
        </button>

        <h2 className="text-2xl font-bold mb-8 flex items-center gap-2">
          <User size={22} /> Editar Usuario
        </h2>

        <div className="space-y-5">

          <input
            type="number"
            placeholder="ID"
            className="w-full border p-3 rounded-lg"
            value={form.id}
            onChange={(e) => handleChange("id", Number(e.target.value))}
          />

          <input
            type="text"
            placeholder="Nombre completo"
            className="w-full border p-3 rounded-lg"
            value={form.nombre}
            onChange={(e) => handleChange("nombre", e.target.value)}
          />

          <div className="relative">
            <Mail className="absolute left-3 top-3 text-gray-400" size={18} />
            <input
              type="email"
              placeholder="Correo electrónico"
              className="w-full border p-3 pl-10 rounded-lg"
              value={form.correo}
              onChange={(e) => handleChange("correo", e.target.value)}
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Nueva contraseña (opcional)"
              className="w-full border p-3 pl-10 pr-10 rounded-lg"
              value={form.contrasena}
              onChange={(e) => handleChange("contrasena", e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Confirmar nueva contraseña"
              className="w-full border p-3 pr-10 rounded-lg"
              value={form.confirmarContrasena}
              onChange={(e) =>
                handleChange("confirmarContrasena", e.target.value)
              }
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <div>
            <label className="flex items-center gap-2 mb-2 font-semibold">
              <Shield size={18} /> Rol
            </label>
            <select
              className="w-full border p-3 rounded-lg"
              value={form.rol}
              onChange={(e) => handleChange("rol", e.target.value)}
            >
              <option value="admin">Administrador</option>
              <option value="usuario">Usuario</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end mt-8">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
          >
            <Save size={18} />
            {loading ? "Guardando..." : "Guardar Cambios"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditUserForm;
