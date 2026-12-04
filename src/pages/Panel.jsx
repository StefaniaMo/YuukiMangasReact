import { useState, useEffect } from "react";
import { db, COLECCION_PRODUCTOS } from "../firebase/config";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import FormProductoContainer from "../components/products/FormProductoContainer";
import Cupon from "../components/Cupon";
import Paginacion from "../components/Paginacion";
import { usePaginacion } from "../hooks/usePaginacion";

/**
 * Página Panel (Administración)
 * Protegida para usuarios con rol 'admin'.
 * Incluye:
 * 1) Pestaña Mangas: CRUD completo con paginación y columna "Subido por".
 * 2) Pestaña Usuarios: Listado de usuarios registrados y opción de eliminar.
 * 3) Pestaña Cupones: Gestión visual de cupones.
 */
const Panel = () => {
  const [tabActivo, setTabActivo] = useState("productos");
  const [productoAEditar, setProductoAEditar] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);

  // Estado para la pestaña de Usuarios
  const [usuarios, setUsuarios] = useState([]);
  const [cargandoUsuarios, setCargandoUsuarios] = useState(false);

  const {
    elementos: productos,
    setElementos: setProductos,
    paginaActual,
    totalPaginas,
    cargando,
    irAPagina,
    recargar,
  } = usePaginacion({
    db,
    nombreColeccion: COLECCION_PRODUCTOS,
    tamanoPagina: 6,
    campoOrden: "nombre",
    direccionOrden: "asc",
  });

  // Carga los usuarios cuando se abre la pestaña correspondiente
  useEffect(() => {
    if (tabActivo !== "usuarios") return;

    const cargarUsuarios = async () => {
      setCargandoUsuarios(true);
      try {
        const snap = await getDocs(collection(db, "usuarios"));
        setUsuarios(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (error) {
        console.error("Error al obtener usuarios:", error);
      } finally {
        setCargandoUsuarios(false);
      }
    };

    cargarUsuarios();
  }, [tabActivo]);

  const eliminarProducto = async (id, nombre) => {
    const confirmado = window.confirm(
      `¿Estás seguro de que deseas eliminar "${nombre}"? Esta acción no se puede deshacer.`
    );
    if (!confirmado) return;

    try {
      await deleteDoc(doc(db, COLECCION_PRODUCTOS, id));
      recargar();
    } catch (error) {
      console.error("Error al eliminar el producto:", error);
      alert("Hubo un error al intentar eliminar el producto.");
    }
  };

  const eliminarUsuario = async (id, nombreCompleto) => {
    const confirmado = window.confirm(
      `¿Estás seguro de que deseas eliminar al usuario "${nombreCompleto}" de Firestore?`
    );
    if (!confirmado) return;

    try {
      await deleteDoc(doc(db, "usuarios", id));
      setUsuarios((prev) => prev.filter((u) => u.id !== id));
    } catch (error) {
      console.error("Error al eliminar usuario:", error);
      alert("Hubo un error al intentar eliminar el usuario.");
    }
  };

  const abrirModalAgregar = () => {
    setProductoAEditar(null);
    setModalAbierto(true);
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
      recargar();
    }
    cerrarModal();
  };

  return (
    <section className="py-6 max-w-6xl mx-auto">
      <h1 className="text-2xl sm:text-3xl font-black text-[#A66946] mb-6">
        ⚙️ Panel de Administración
      </h1>

      {/* Navegación por pestañas */}
      <div className="flex flex-wrap gap-2 border-b-2 border-[#BDD9A9] mb-6">
        <button
          type="button"
          onClick={() => setTabActivo("productos")}
          className={`px-5 py-2.5 text-sm font-bold rounded-t-xl transition-colors cursor-pointer ${
            tabActivo === "productos"
              ? "bg-[#A66946] text-white"
              : "bg-stone-100 text-stone-600 hover:bg-stone-200"
          }`}
        >
          📚 Mangas
        </button>
        <button
          type="button"
          onClick={() => setTabActivo("usuarios")}
          className={`px-5 py-2.5 text-sm font-bold rounded-t-xl transition-colors cursor-pointer ${
            tabActivo === "usuarios"
              ? "bg-[#A66946] text-white"
              : "bg-stone-100 text-stone-600 hover:bg-stone-200"
          }`}
        >
          👥 Usuarios
        </button>
        <button
          type="button"
          onClick={() => setTabActivo("cupones")}
          className={`px-5 py-2.5 text-sm font-bold rounded-t-xl transition-colors cursor-pointer ${
            tabActivo === "cupones"
              ? "bg-[#A66946] text-white"
              : "bg-stone-100 text-stone-600 hover:bg-stone-200"
          }`}
        >
          🎟️ Cupones
        </button>
      </div>

      {/* Pestaña Productos */}
      {tabActivo === "productos" && (
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <h2 className="text-lg font-bold text-[#2d2623]">
              Listado de Mangas en Firestore
            </h2>
            <button
              type="button"
              onClick={abrirModalAgregar}
              className="px-4 py-2 bg-[#A66946] hover:bg-[#8e5737] text-white text-sm font-bold rounded-xl shadow transition-colors cursor-pointer"
            >
              + Agregar Manga
            </button>
          </div>

          {cargando && productos.length === 0 ? (
            <div className="py-12 text-center text-[#A66946] font-bold">
              Cargando mangas desde Firestore...
            </div>
          ) : productos.length === 0 ? (
            <div className="py-12 text-center bg-stone-50 border border-stone-200 rounded-2xl text-stone-500 text-sm">
              No hay mangas cargados todavía.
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
                    <th className="p-3">Subido por</th>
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
                      <td className="p-3 font-bold text-[#2d2623]">
                        {prod.nombre}
                      </td>
                      <td className="p-3 text-stone-600">
                        {prod.categoria || "-"}
                      </td>
                      <td className="p-3 font-bold text-[#A66946]">
                        ${Number(prod.precio).toLocaleString()}
                      </td>
                      <td className="p-3 text-stone-600">{prod.stock ?? 0}</td>
                      <td className="p-3 text-xs text-stone-600">
                        {prod.creadoPor || "Sin registrar"}
                      </td>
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

          {/* Paginación */}
          <Paginacion
            paginaActual={paginaActual}
            totalPaginas={totalPaginas}
            alCambiarPagina={irAPagina}
            deshabilitado={cargando}
          />
        </div>
      )}

      {/* Pestaña Usuarios */}
      {tabActivo === "usuarios" && (
        <div>
          <h2 className="text-lg font-bold text-[#2d2623] mb-4">
            Administración de Usuarios
          </h2>

          {cargandoUsuarios ? (
            <div className="py-12 text-center text-[#A66946] font-bold">
              Cargando usuarios...
            </div>
          ) : usuarios.length === 0 ? (
            <div className="py-12 text-center bg-stone-50 border border-stone-200 rounded-2xl text-stone-500 text-sm">
              No hay usuarios registrados en Firestore.
            </div>
          ) : (
            <div className="overflow-x-auto bg-white border-2 border-[#BDD9A9] rounded-2xl shadow-sm">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#F2E8C9] text-[#2d2623] text-xs uppercase tracking-wider border-b border-[#BDD9A9]">
                    <th className="p-3">Nombre y Apellido</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Rol</th>
                    <th className="p-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {usuarios.map((u) => {
                    const nombreCompleto =
                      `${u.nombre || ""} ${u.apellido || ""}`.trim() ||
                      "Sin nombre";
                    return (
                      <tr key={u.id} className="hover:bg-stone-50 transition-colors">
                        <td className="p-3 font-bold text-[#2d2623]">
                          {nombreCompleto}
                        </td>
                        <td className="p-3 text-stone-600">{u.email || "-"}</td>
                        <td className="p-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              u.rol === "admin"
                                ? "bg-[#A66946] text-white"
                                : "bg-[#BDD9A9]/60 text-[#2d2623]"
                            }`}
                          >
                            {u.rol || "user"}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          {u.rol !== "admin" ? (
                            <button
                              type="button"
                              onClick={() => eliminarUsuario(u.id, nombreCompleto)}
                              className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                            >
                              Eliminar Usuario
                            </button>
                          ) : (
                            <span className="text-xs text-stone-400 italic">
                              Administrador
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Pestaña Cupones */}
      {tabActivo === "cupones" && <Cupon />}

      {/* Modal para Crear / Editar Manga */}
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
                {productoAEditar ? "Editar Manga" : "Agregar Nuevo Manga"}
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

export default Panel;
