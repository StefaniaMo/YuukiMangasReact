import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/layout/Layout";
import Bienvenida from "./components/Bienvenida";
import ItemListContainer from "./components/products/ItemListContainer";
import ItemDetailContainer from "./components/products/ItemDetailContainer";
import Publicar from "./components/vender/Publicar";
import Carrito from "./pages/Carrito";
import Cupon from "./components/Cupon";
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import Panel from "./pages/Panel";
import MisProductos from "./pages/MisProductos";
import ScrollToTop from "./components/ScrollToTop";
import RutaProtegida from "./components/RutaProtegida";

const Contacto = () => (
  <h2 style={{ padding: "2rem 0", color: "#A66946" }}>Página de Contacto</h2>
);

function App() {
  return (
    <Layout>
      <ScrollToTop />
      <Routes>
        {/* Ruta Inicio: muestra solo 8 mangas y el botón "Ver todo" */}
        <Route
          path="/"
          element={
            <>
              <Bienvenida />
              <ItemListContainer limite={8} />
            </>
          }
        />

        {/* Ruta Productos: muestra todo el catálogo completo sin límite */}
        <Route path="/productos" element={<ItemListContainer />} />

        {/* Detalle del producto */}
        <Route path="/producto/:id" element={<ItemDetailContainer />} />
        {/* Ruta para publicar/vender mangas */}
        <Route path="/vender" element={<Publicar />} />
        <Route path="/carrito" element={<Carrito />} />
        <Route path="/cupones" element={<Cupon />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route
          path="/panel"
          element={
            <RutaProtegida requiereAdmin>
              <Panel />
            </RutaProtegida>
          }
        />
        <Route
          path="/mis-productos"
          element={
            <RutaProtegida rolRequerido="user">
              <MisProductos />
            </RutaProtegida>
          }
        />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default App;
