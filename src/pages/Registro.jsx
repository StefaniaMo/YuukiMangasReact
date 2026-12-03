import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { doc, setDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";

/**
 * Página Registro
 * Crea un nuevo usuario en Firebase Auth y guarda su perfil (nombre, apellido, rol: 'user')
 * en la colección 'usuarios' de Firestore. Estilizado con Tailwind CSS.
 */
const Registro = () => {
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const { signup } = useAuth();
  const navigate = useNavigate();

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    setCargando(true);

    try {
      const credencial = await signup(email.trim(), password);

      // Guardamos datos adicionales en Firestore en la colección 'usuarios'
      await setDoc(doc(db, "usuarios", credencial.user.uid), {
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        email: email.trim(),
        rol: "user",
      });

      navigate("/");
    } catch (err) {
      console.error("Error al registrar usuario:", err);
      if (err.code === "auth/email-already-in-use") {
        setError("Este correo electrónico ya está registrado.");
      } else if (err.code === "auth/invalid-email") {
        setError("El formato del correo electrónico no es válido.");
      } else if (err.code === "auth/weak-password") {
        setError("La contraseña es demasiado débil (mínimo 6 caracteres).");
      } else {
        setError("No se pudo completar el registro. Intenta nuevamente.");
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <section className="py-12 px-4 flex justify-center">
      <div className="w-full max-w-md bg-white border-2 border-[#BDD9A9] rounded-2xl p-6 sm:p-8 shadow-sm">
        <h1 className="text-2xl font-black text-[#A66946] text-center mb-1">
          Crear Cuenta
        </h1>
        <p className="text-xs text-stone-500 text-center mb-6">
          Únete a YuukiMangas para gestionar tus compras
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={manejarEnvio} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-stone-700 uppercase tracking-wide">
                Nombre
              </label>
              <input
                type="text"
                required
                placeholder="Ej: Yuuki"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm focus:outline-none focus:border-[#A66946]"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-stone-700 uppercase tracking-wide">
                Apellido
              </label>
              <input
                type="text"
                required
                placeholder="Ej: Tanaka"
                value={apellido}
                onChange={(e) => setApellido(e.target.value)}
                className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm focus:outline-none focus:border-[#A66946]"
              />
            </div>
          </div>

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
              className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm focus:outline-none focus:border-[#A66946]"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wide">
              Contraseña
            </label>
            <input
              type="password"
              required
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm focus:outline-none focus:border-[#A66946]"
            />
          </div>

          <button
            type="submit"
            disabled={cargando}
            className="mt-2 w-full py-2.5 px-4 bg-[#A66946] hover:bg-[#8e5737] disabled:bg-stone-300 text-white font-bold rounded-xl text-sm shadow transition-colors cursor-pointer"
          >
            {cargando ? "Registrando..." : "Crear Cuenta"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-stone-500">
          ¿Ya tienes cuenta?{" "}
          <Link
            to="/login"
            className="font-bold text-[#A66946] hover:underline"
          >
            Inicia sesión aquí
          </Link>
        </p>
      </div>
    </section>
  );
};

export default Registro;
