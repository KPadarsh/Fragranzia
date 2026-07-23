import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import UserLayout from "../layout/UserLayout";
import { AuthContext } from "../../context/AuthContext";

const UserProtectedRoute = () => {
  const { auth } = React.useContext(AuthContext);
  const token = auth?.accessToken || localStorage.getItem("accessToken");
  const role = auth?.role || localStorage.getItem("role");

  if (!token) {
    return <Navigate to="/signin" replace />;
  }

  if (role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  return (
    <UserLayout>
      <Outlet />
    </UserLayout>
  );
};

export default UserProtectedRoute;