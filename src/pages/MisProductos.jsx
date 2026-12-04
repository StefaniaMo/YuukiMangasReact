import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { db, COLECCION_PRODUCTOS } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import FormProductoContainer from "../components/products/FormProductoContainer";

/**
 * Página MisProductos
 * Panel exclusivo para usuarios autenticados con rol "user".
 * Permite ver, editar y eliminar únicamente los mangas subidos por el usuario actual.
 */
const MisProductos = () => {
  const { user } = useAuth();
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [productoAEditar, setProductoAEditar] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);

  useEffect(() => {
    const cargarMisProductos = async () => {
      if (!user?.uid) return;
      setCargando(true);
      setError("");

      try {
        const q = query(
          collection(db, COLECCION_PRODUCTOS),
          where("creadoPorUid", "==", user.uid)
        );
        const snap = await getDocs(q);
        const lista = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setProductos(lista);
      } catch (err) {
        console.error("Error al cargar tus mangas:", err);
        setError("No se pudieron cargar tus publicaciones. Intenta más tarde.");
      } finally {
        setCargando(false);
      }
    };

    cargarMisProductos();
  }, [user?.uid]);

  const eliminarProducto = async (id, nombre) => {
    const confirmado = window.confirm(
      `¿Estás seguro de que deseas eliminar "${nombre}"? Esta acción no se puede deshacer.`
    );
    if (!confirmado) return;

    try {
      await deleteDoc(doc(db, COLECCION_PRODUCTOS, id));
      setProductos((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error("Error al eliminar tu manga:", err);
      alert("Hubo un error al intentar eliminar el manga.");
    }
  };

  const abrirModalEditar = (producto) => {
    setProductoAEditar(producto);
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setProductoAEditar(null);
    setModalAbierto(false);
  };

  const handleProductoGuardado = (productoGuardado, esEdicion) => {
    if (esEdicion) {
      setProductos((prev) =>
        prev.map((p) => (p.id === productoGuardado.id ? productoGuardado : p))
      );
    } else {
      setProductos((prev) => [...prev, productoGuardado]);
    }
    cerrarModal();
  };

  return (
    <section className="py-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6 pb-3 border-b-2 border-[#BDD9A9]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#A66946]">
            📚 Mis Productos
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Administra los mangas que publicaste en YuukiMangas
          </p>
        </div>
        <Link
          to="/vender"
          className="self-start sm:self-auto px-4 py-2 bg-[#A66946] hover:bg-[#8e5737] text-white text-sm font-bold rounded-xl shadow transition-colors"
        >
          + Publicar Manga
        </Link>
      </div>

      {cargando ? (
        <div className="py-12 text-center text-[#A66946] font-bold">
          Cargando tus publicaciones...
        </div>
      ) : error ? (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
          {error}
        </div>
      ) : productos.length === 0 ? (
        <div className="py-16 px-6 text-center bg-white border-2 border-[#BDD9A9] rounded-2xl shadow-sm">
          <p className="text-stone-600 text-base font-medium">
            Aún no subiste nada.{" "}
            <Link
              to="/vender"
              className="text-[#A66946] font-bold underline hover:text-[#8e5737]"
            >
              Presiona aquí
            </Link>{" "}
            para publicar tu manga
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto bg-white border-2 border-[#BDD9A9] rounded-2xl shadow-sm">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F2E8C9] text-[#2d2623] text-xs uppercase tracking-wider border-b border-[#BDD9A9]">
                <th className="p-3">Portada</th>
                <th className="p-3">Nombre</th>
                <th className="p-3">Categoría</th>
                <th className="p-3">Precio</th>
                <th className="p-3">Stock</th>
                <th className="p-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {productos.map((prod) => (
                <tr key={prod.id} className="hover:bg-stone-50 transition-colors">
                  <td className="p-3">
                    <img
                      src={
                        prod.imagen ||
                        "https://via.placeholder.com/50x70?text=Manga"
                      }
                      alt={prod.nombre}
                      className="w-12 h-16 object-cover rounded border border-stone-200"
                    />
                  </td>
                  <td className="p-3 font-bold text-[#2d2623]">{prod.nombre}</td>
                  <td className="p-3 text-stone-600">
                    {prod.categoria || "-"}
                  </td>
                  <td className="p-3 font-bold text-[#A66946]">
                    ${Number(prod.precio).toLocaleString()}
                  </td>
                  <td className="p-3 text-stone-600">{prod.stock ?? 0}</td>
                  <td className="p-3 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => abrirModalEditar(prod)}
                      className="px-3 py-1.5 border border-[#A66946] text-[#A66946] hover:bg-[#F2C5BB]/40 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => eliminarProducto(prod.id, prod.nombre)}
                      className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal de Edición */}
      {modalAbierto && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={cerrarModal}
        >
          <div
            className="bg-white border-2 border-[#BDD9A9] rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-stone-200">
              <h3 className="text-lg font-black text-[#A66946]">
                Editar Manga
              </h3>
              <button
                type="button"
                onClick={cerrarModal}
                className="w-8 h-8 rounded-full hover:bg-stone-100 text-stone-500 font-bold flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <FormProductoContainer
              productoAEditar={productoAEditar}
              onProductoAgregado={handleProductoGuardado}
            />
          </div>
        </div>
      )}
    </section>
  );
};

export default MisProductos;
