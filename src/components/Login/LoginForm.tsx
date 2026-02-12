import React, { useState } from "react";
import { AuthService } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";

const LoginForm = () => {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { user, token } = await AuthService.login(email, password);

      login(user, token);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Error inesperado");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="w-full lg:w-1/2 flex items-center justify-center bg-gray-100">
      <div className="w-full max-w-md px-8">
        <h2 className="text-2xl font-semibold text-gray-800">
          Bienvenido de nuevo
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Ingrese sus credenciales para gestionar su inventario y ventas.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="block text-sm text-gray-600 mb-1">
              Correo electrónico
            </label>
            <input
              type="email"
              placeholder="ejemplo@planta.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-600"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">
              Contraseña
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-600"
              required
            />
          </div>

          {error && (
            <p className="text-red-500 text-sm">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 text-white py-2.5 rounded-md hover:bg-green-700 transition font-medium disabled:opacity-60"
          >
            {loading ? "Ingresando..." : "INGRESAR AL SISTEMA"}
          </button>
        </form>

        <div className="mt-8 text-center text-xs text-gray-400">
          © ERP Plantas
        </div>
      </div>
    </section>
  );
};

export default LoginForm;
