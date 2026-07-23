import React, { useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import AdminLayout from "../layout/AdminLayout";
import { AuthContext } from "../../context/AuthContext";
import { toast } from "react-hot-toast";

const AdminProtectRoute = () => {
  const { auth } = React.useContext(AuthContext);
  const token = auth?.accessToken || localStorage.getItem("accessToken");
  const role = auth?.role || localStorage.getItem("role");

  useEffect(() => {
    if (token && role !== "admin") {
      toast.error("Access denied. Admin privileges required.");
    }
  }, [token, role]);

  if (!token) {
    return <Navigate to="/signin" replace />;
  }

  if (role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  );
};

export default AdminProtectRoute;