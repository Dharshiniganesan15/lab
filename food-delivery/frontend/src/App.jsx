import { Routes, Route, Link, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import Login from "./pages/Login.jsx";
import Restaurants from "./pages/Restaurants.jsx";
import Menu from "./pages/Menu.jsx";
import Cart from "./pages/Cart.jsx";
import Orders from "./pages/Orders.jsx";
import Track from "./pages/Track.jsx";
import AdminRestaurants from "./pages/admin/RestaurantsManage.jsx";
import AdminMenu from "./pages/admin/MenuManage.jsx";
import AdminOrders from "./pages/admin/OrdersMonitor.jsx";
import AssignAgent from "./pages/admin/AssignAgent.jsx";
import MyRestaurant from "./pages/owner/MyRestaurant.jsx";
import MyMenu from "./pages/owner/MyMenu.jsx";
import Register from "./pages/Register.jsx";

function Protected({ roles, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
}

function Layout({ children }) {
  const { user, logout } = useAuth();
  return (
    <div style={{ padding: 16, fontFamily: "system-ui, sans-serif" }}>
      <nav style={{ display: "flex", gap: 12, marginBottom: 16 }}>
        <Link to="/">Restaurants</Link>
        <Link to="/orders">My Orders</Link>
        {user?.role === "Owner" && (
          <>
            <Link to="/owner/restaurant">My Restaurant</Link>
            <Link to="/owner/menu">My Menu</Link>
          </>
        )}
        {user?.role === "Admin" && (
          <>
            <Link to="/admin/restaurants">Admin Restaurants</Link>
            <Link to="/admin/menu">Admin Menu</Link>
            <Link to="/admin/orders">Admin Orders</Link>
            <Link to="/admin/assign">Assign Agent</Link>
          </>
        )}
        <span style={{ marginLeft: "auto" }}>
          {user ? (
            <>
              <span style={{ marginRight: 8 }}>Hi, {user.name}</span>
              <button onClick={logout}>Logout</button>
            </>
          ) : (
            <Link to="/login">Login</Link>
          )}
        </span>
      </nav>
      {children}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<Restaurants />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/restaurant/:id" element={<Menu />} />
          <Route path="/cart" element={<Cart />} />
          <Route
            path="/orders"
            element={
              <Protected roles={["Customer", "Admin", "Agent"]}>
                <Orders />
              </Protected>
            }
          />
          <Route
            path="/track/:orderId"
            element={
              <Protected roles={["Customer", "Admin"]}>
                <Track />
              </Protected>
            }
          />

          <Route
            path="/owner/restaurant"
            element={
              <Protected roles={["Owner"]}>
                <MyRestaurant />
              </Protected>
            }
          />
          <Route
            path="/owner/menu"
            element={
              <Protected roles={["Owner"]}>
                <MyMenu />
              </Protected>
            }
          />

          <Route
            path="/admin/restaurants"
            element={
              <Protected roles={["Admin"]}>
                <AdminRestaurants />
              </Protected>
            }
          />
          <Route
            path="/admin/menu"
            element={
              <Protected roles={["Admin"]}>
                <AdminMenu />
              </Protected>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <Protected roles={["Admin"]}>
                <AdminOrders />
              </Protected>
            }
          />
          <Route
            path="/admin/assign"
            element={
              <Protected roles={["Admin"]}>
                <AssignAgent />
              </Protected>
            }
          />
        </Routes>
      </Layout>
    </AuthProvider>
  );
}
