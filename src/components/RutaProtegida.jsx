import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * Componente RutaProtegida
 * Restringe el acceso a rutas privadas.
 * Si requiereAdmin es true, verifica además que user.rol === "admin".
 */
const RutaProtegida = ({ children, requiereAdmin = false }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="py-16 text-center text-[#A66946] font-bold">
        Verificando permisos...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requiereAdmin && user.rol !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default RutaProtegida;
