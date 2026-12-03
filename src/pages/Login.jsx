import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * Página Login
 * Formulario de inicio de sesión con Firebase Auth,
 * manejo de errores y estado de carga. Estilizado con Tailwind CSS.
 */
const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      await login(email.trim(), password);
      navigate("/");
    } catch (err) {
      console.error("Error al iniciar sesión:", err);
      if (
        err.code === "auth/invalid-credential" ||
        err.code === "auth/wrong-password" ||
        err.code === "auth/user-not-found"
      ) {
        setError("Correo electrónico o contraseña incorrectos.");
      } else if (err.code === "auth/too-many-requests") {
        setError("Demasiados intentos fallidos. Intenta nuevamente más tarde.");
      } else {
        setError("No se pudo iniciar sesión. Verifica tus datos.");
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <section className="py-12 px-4 flex justify-center">
      <div className="w-full max-w-md bg-white border-2 border-[#BDD9A9] rounded-2xl p-6 sm:p-8 shadow-sm">
        <h1 className="text-2xl font-black text-[#A66946] text-center mb-1">
          Iniciar Sesión
        </h1>
        <p className="text-xs text-stone-500 text-center mb-6">
          Ingresa con tu cuenta de YuukiMangas
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={manejarEnvio} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wide">
              Correo electrónico
            </label>
            <input
              type="email"
              required
              placeholder="tu.correo@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm focus:outline-none focus:border-[#A66946] focus:ring-1 focus:ring-[#A66946]"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wide">
              Contraseña
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm focus:outline-none focus:border-[#A66946] focus:ring-1 focus:ring-[#A66946]"
            />
          </div>

          <button
            type="submit"
            disabled={cargando}
            className="mt-2 w-full py-2.5 px-4 bg-[#A66946] hover:bg-[#8e5737] disabled:bg-stone-300 text-white font-bold rounded-xl text-sm shadow transition-colors cursor-pointer"
          >
            {cargando ? "Ingresando..." : "Ingresar"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-stone-500">
          ¿No tienes cuenta todavía?{" "}
          <Link
            to="/registro"
            className="font-bold text-[#A66946] hover:underline"
          >
            Regístrate aquí
          </Link>
        </p>
      </div>
    </section>
  );
};

export default Login;
