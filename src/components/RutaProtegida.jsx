import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * Componente RutaProtegida
 * Restringe el acceso a rutas privadas.
 * Soporta `requiereAdmin` (compatibilidad) o `rolRequerido` ("admin" | "user").
 */
const RutaProtegida = ({ children, requiereAdmin = false, rolRequerido }) => {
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

  const rolObjetivo = rolRequerido || (requiereAdmin ? "admin" : null);
  if (rolObjetivo && user.rol !== rolObjetivo) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default RutaProtegida;
