import React, { useContext } from "react";
import HomePage from "./pages/client/HomePage";
import Signup from "./pages/client/Signup";
import Signin from "./pages/client/Signin";
import ProductsPage from "./pages/client/ProductPage";
import SinglePage from "./pages/client/SinglePage";

import { Routes, Route, Outlet, Navigate } from "react-router-dom";
import AboutPage from "./pages/client/AboutPage";
import CartPage from "./pages/client/Cart";
import PaymentPage from "./pages/client/PaymentPage";
import ProductDetailsPage from "./pages/client/SinglePage";
import ProfilePage from "./pages/client/ProfilePage";
import AddressPage from "./pages/client/AddressPage";
import WishlistPage from "./pages/client/WishlistPage";
import OrdersPage from "./pages/client/OrdersPage";

// Layouts & Protected Routes
import UserLayout from "./components/layout/UserLayout";
import UserProtectedRoute from "./components/protected-route/UserProtectcRoute";
import AdminProtectRoute from "./components/protected-route/AdminProtectRoute";
import DefaultProtectRoute from "./components/protected-route/DefaultProtectRoute";
import { AuthContext } from "./context/AuthContext";

// Admin Imports
import AdminLayout from "./components/layout/AdminLayout";
import AdminProductsPage from "./pages/admin/AdminProductsPage";
import AdminAddProductPage from "./pages/admin/AdminAddProductPage";
import AdminCategoriesPage from "./pages/admin/AdminCategoriesPage";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminCustomersPage from "./pages/admin/AdminCustomersPage";

const PublicLayout = () => {
  const { auth } = useContext(AuthContext);
  const role = auth?.role || localStorage.getItem("role");

  if (role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  return (
    <UserLayout>
      <Outlet />
    </UserLayout>
  );
};

function App() {
  return (
    <>
      <Routes>
        {/* Guest Routes - Redirect to Home if already logged in */}
        <Route element={<DefaultProtectRoute />}>
          <Route path="/signin" element={<Signin />} />
          <Route path="/signup" element={<Signup />} />
        </Route>

        {/* Public Client Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/product/:id" element={<ProductDetailsPage />} />
          <Route path="/about" element={<AboutPage />} />
        </Route>

        {/* Private Client Routes */}
        <Route element={<UserProtectedRoute />}>
          <Route path="/cart" element={<CartPage />} />
          <Route path="/payment" element={<PaymentPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/address" element={<AddressPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/orders" element={<OrdersPage />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin" element={<AdminProtectRoute />}>
          {/* Default admin route redirects to dashboard */}
          <Route index element={<AdminDashboardPage />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="products" element={<AdminProductsPage />} />
          <Route
            path="products/add-products"
            element={<AdminAddProductPage />}
          />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="customers" element={<AdminCustomersPage />} />
          {/* Add more admin routes here */}
        </Route>
      </Routes>
    </>
  );
}

export default App;
