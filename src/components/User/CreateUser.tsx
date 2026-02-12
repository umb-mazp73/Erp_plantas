import { useState } from "react";
import {
  User,
  Mail,
  Lock,
  Shield,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  X
} from "lucide-react";
import { AuthService } from "../../services/authService";

type FormData = {
  id: number | "";
  nombre: string;
  correo: string;
  contrasena: string;
  confirmarContrasena: string;
  rol: string;
};

interface Props {
  onClose: () => void;
  onSuccess: () => void;
}

const CreateUserWizard = ({ onClose, onSuccess }: Props) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState<FormData>({
    id: "",
    nombre: "",
    correo: "",
    contrasena: "",
    confirmarContrasena: "",
    rol: "usuario",
  });

  const handleChange = (field: keyof FormData, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const nextStep = () => {
    if (step === 1) {
      if (form.id === "" || !form.nombre || !form.correo) {
        alert("Completa todos los campos");
        return;
      }
    }

    if (step === 2) {
      if (!form.contrasena) {
        alert("La contraseña es obligatoria");
        return;
      }

      if (form.contrasena !== form.confirmarContrasena) {
        alert("Las contraseñas no coinciden");
        return;
      }
    }

    setStep((prev) => prev + 1);
  };

  const prevStep = () => setStep((prev) => prev - 1);

  const handleSubmit = async () => {
    try {
      setLoading(true);

      await AuthService.createUsuario({
        id: form.id as number,
        nombre: form.nombre,
        correo: form.correo,
        rol: form.rol,
        contrasena: form.contrasena,
      });

      alert("Usuario creado correctamente");

      onSuccess();
      onClose();

    } catch (error: any) {
      alert(error.message || "Error al crear usuario");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="max-w-3xl w-full bg-white p-8 rounded-2xl shadow-xl relative">

        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition"
        >
          <X size={20} />
        </button>

        <div className="flex items-center justify-between mb-10">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`flex-1 text-center font-semibold ${
                step >= s ? "text-green-600" : "text-gray-400"
              }`}
            >
              Paso {s}
            </div>
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <User size={20} /> Información Personal
            </h2>

            <input
              type="number"
              placeholder="ID del usuario"
              className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-green-500"
              value={form.id}
              onChange={(e) =>
                handleChange(
                  "id",
                  e.target.value === "" ? "" : Number(e.target.value)
                )
              }
            />

            <input
              type="text"
              placeholder="Nombre completo"
              className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-green-500"
              value={form.nombre}
              onChange={(e) => handleChange("nombre", e.target.value)}
            />

            <div className="relative">
              <Mail className="absolute left-3 top-3 text-gray-400" size={18} />
              <input
                type="email"
                placeholder="Correo electrónico"
                className="w-full border p-3 pl-10 rounded-lg focus:ring-2 focus:ring-green-500"
                value={form.correo}
                onChange={(e) => handleChange("correo", e.target.value)}
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Lock size={20} /> Credenciales
            </h2>

            <input
              type="password"
              placeholder="Contraseña"
              className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-green-500"
              value={form.contrasena}
              onChange={(e) => handleChange("contrasena", e.target.value)}
            />

            <input
              type="password"
              placeholder="Confirmar contraseña"
              className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-green-500"
              value={form.confirmarContrasena}
              onChange={(e) =>
                handleChange("confirmarContrasena", e.target.value)
              }
            />
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Shield size={20} /> Permisos del Sistema
            </h2>

            <div className="grid grid-cols-2 gap-6">
              <div
                onClick={() => handleChange("rol", "admin")}
                className={`p-5 border rounded-xl cursor-pointer transition ${
                  form.rol === "admin"
                    ? "border-green-500 bg-green-50"
                    : "hover:border-green-300"
                }`}
              >
                <h3 className="font-semibold">Administrador</h3>
                <p className="text-sm text-gray-500 mt-2">
                  Acceso total al sistema
                </p>
              </div>

              <div
                onClick={() => handleChange("rol", "usuario")}
                className={`p-5 border rounded-xl cursor-pointer transition ${
                  form.rol === "usuario"
                    ? "border-green-500 bg-green-50"
                    : "hover:border-green-300"
                }`}
              >
                <h3 className="font-semibold">Usuario</h3>
                <p className="text-sm text-gray-500 mt-2">
                  Acceso limitado al sistema
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-between mt-10">
          {step > 1 && (
            <button
              onClick={prevStep}
              className="flex items-center gap-2 px-5 py-2 border rounded-lg hover:bg-gray-100"
            >
              <ChevronLeft size={16} /> Anterior
            </button>
          )}

          {step < 3 ? (
            <button
              onClick={nextStep}
              className="flex items-center gap-2 px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Siguiente <ChevronRight size={16} />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              <CheckCircle size={18} />
              {loading ? "Guardando..." : "Guardar Usuario"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateUserWizard;
