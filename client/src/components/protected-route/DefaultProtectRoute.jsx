import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";

const DefaultProtectRoute = () => {
  const { auth } = React.useContext(AuthContext);
  const token = auth?.accessToken || localStorage.getItem("accessToken");
  const role = auth?.role || localStorage.getItem("role");

  if (token) {
    if (role === "admin") {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default DefaultProtectRoute;
