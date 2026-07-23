import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Box,
  Tags,
  Users,

  ShoppingCart,
  LogOut,
} from "lucide-react";

const AdminSidebar = ({ isOpen, setIsOpen }) => {
  const location = useLocation();

  const navItems = [
    { name: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    { name: "Products", path: "/admin/products", icon: Box },
    { name: "Categories", path: "/admin/categories", icon: Tags },
    { name: "Customers", path: "/admin/customers", icon: Users },
    { name: "Orders", path: "/admin/orders", icon: ShoppingCart },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black/50 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      <div className={`fixed inset-y-0 left-0 z-30 flex h-screen w-64 flex-col justify-between border-r border-gray-200 bg-white transition-transform lg:static lg:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div>
          <div className="flex h-16 items-center px-6 border-b border-gray-100">
          <Link to="/admin" className="text-2xl font-bold text-[#0da461]">
            Fragranzia
          </Link>
        </div>
        <nav className="mt-4 flex flex-col gap-1 px-4 text-sm font-medium">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 rounded-md px-3 py-2 transition-colors ${
                  isActive
                    ? "bg-green-50 text-[#0da461]"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <Icon size={18} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-4">
        <button 
          onClick={() => {
            localStorage.clear();
            window.location.href = "/signin";
          }}
          className="flex w-full items-center gap-3 rounded-md bg-[#da0d0d] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#b00a0a] cursor-pointer"
        >
          <LogOut size={18} />
          Log Out
        </button>
      </div>
      </div>
    </>
  );
};

export default AdminSidebar;
