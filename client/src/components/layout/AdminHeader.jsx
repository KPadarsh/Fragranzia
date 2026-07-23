import React from "react";
import { Bell, UserCircle2, Menu } from "lucide-react";

const AdminHeader = ({ onMenuClick }) => {
  return (
    <header className="flex h-16 w-full items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-8">
      <div className="flex items-center gap-4">
        <button 
          className="block lg:hidden text-gray-500 hover:text-gray-700 transition-colors"
          onClick={onMenuClick}
        >
          <Menu size={24} />
        </button>
        <h1 className="text-xl font-semibold text-gray-800 hidden sm:block">
          Admin Control Panel
        </h1>
      </div>

      <div className="flex items-center gap-4 sm:gap-6">
        <button className="relative text-gray-500 hover:text-gray-700 transition-colors">
          <Bell size={20} />
        </button>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-medium text-gray-800">Admin User</p>
            <p className="text-xs text-gray-500">Super Admin</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-500">
            <UserCircle2 size={24} />
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
