import React, { useState, useEffect } from "react";
import Table from "../../components/admin/ui/Table";
import Pagination from "../../components/admin/ui/Pagination";
import { Lock, Unlock, Trash2, Search, RotateCw } from "lucide-react";
import AdminService from "../../../service/AdminService";
import { toast } from "react-hot-toast";

const AdminCustomersPage = () => {
  const [users, setUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 5;

  const currentUserId = localStorage.getItem("userId");

  const { getUsers, toggleBlockUser, deleteUser } = AdminService();

  const fetchUsers = async (query = "") => {
    setIsLoading(true);
    try {
      const res = await getUsers(query);
      if (res.status === "success" && res.data) {
        setUsers(res.data);
      }
    } catch (error) {
      console.error("Failed to fetch users:", error);
      toast.error(error.response?.data?.message || "Failed to load users list");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(searchQuery);
  }, []);

  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    fetchUsers(query);
    setCurrentPage(1); // Reset to first page
  };

  const handleToggleBlock = async (user) => {
    if (user._id === currentUserId) {
      toast.error("You cannot block your own admin account!");
      return;
    }

    try {
      const res = await toggleBlockUser(user._id);
      if (res.status === "success") {
        toast.success(`User ${user.isBlocked ? "unblocked" : "blocked"} successfully!`);
        setUsers((prev) =>
          prev.map((u) =>
            u._id === user._id ? { ...u, isBlocked: !u.isBlocked } : u
          )
        );
      }
    } catch (error) {
      console.error("Failed to toggle block status:", error);
      toast.error(error.response?.data?.message || "Failed to update block status");
    }
  };

  const handleDeleteUser = async (user) => {
    if (user._id === currentUserId) {
      toast.error("You cannot delete your own admin account!");
      return;
    }

    if (!window.confirm(`Are you sure you want to delete user "${user.name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const res = await deleteUser(user._id);
      if (res.status === "success") {
        toast.success("User deleted successfully!");
        setUsers((prev) => prev.filter((u) => u._id !== user._id));
      }
    } catch (error) {
      console.error("Failed to delete user:", error);
      toast.error(error.response?.data?.message || "Failed to delete user");
    }
  };

  // Pagination Math
  const totalPages = Math.max(Math.ceil(users.length / usersPerPage), 1);
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = users.slice(indexOfFirstUser, indexOfLastUser);

  const tableColumns = ["Name", "Email", "Role", "Registered Date", "Actions", "Status"];

  return (
    <div className="relative flex flex-col gap-6 h-full">
      {/* Header and Sync Actions */}
      <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Customers</h1>
          <p className="text-sm text-gray-500 mt-1">Manage user account access, block/unblock status, and account deletion.</p>
        </div>
        <button
          onClick={() => fetchUsers(searchQuery)}
          className="w-full sm:w-auto justify-center px-4 py-2 rounded-md font-medium transition-colors duration-200 ease-in-out bg-white border border-gray-200 shadow-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 text-sm cursor-pointer"
        >
          <RotateCw size={14} className={isLoading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Filters & Search Area */}
      <div className="flex flex-col md:flex-row gap-4 md:items-center">
        <div className="flex-1 w-full bg-white rounded-md border border-gray-200 p-2 flex items-center shadow-sm">
          <Search size={18} className="text-gray-400 ml-2" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="block w-full border-none bg-transparent px-3 py-1.5 text-sm placeholder-gray-400 focus:outline-none focus:ring-0"
          />
        </div>
        <div className="text-sm font-semibold text-gray-500 px-1">
          Total Users: {users.length}
        </div>
      </div>

      {/* Table Area */}
      {isLoading ? (
        <div className="flex-1 min-h-[300px] bg-white rounded-md border border-gray-200 shadow-sm flex flex-col items-center justify-center gap-2 text-gray-500">
          <RotateCw className="h-8 w-8 animate-spin text-[#0da461]" />
          <span className="text-sm font-medium">Loading customers list...</span>
        </div>
      ) : (
        <div className="bg-white shadow-sm border border-gray-200 rounded-md">
          <div className="p-4">
            <Table
              columns={tableColumns}
              isEmpty={currentUsers.length === 0}
              emptyMessage="No customers found matching the search criteria"
            >
              {currentUsers.map((user) => (
                <tr
                  key={user._id}
                  className={`border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors ${
                    user.isBlocked ? "opacity-60 bg-gray-50/50" : ""
                  }`}
                >
                  <td className="px-6 py-4 font-semibold text-gray-800 text-sm">
                    {user.name}
                    {user._id === currentUserId && (
                      <span className="ml-2 text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded border border-blue-100">
                        You
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-sm">{user.email}</td>
                  <td className="px-6 py-4 text-gray-500 text-sm">
                    <span className={`capitalize text-xs font-semibold px-2 py-0.5 rounded ${
                      user.role === "admin" ? "bg-purple-50 text-purple-600 border border-purple-100" : "bg-gray-50 text-gray-600 border border-gray-100"
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-sm">
                    {new Date(user.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2.5">
                      <button
                        onClick={() => handleToggleBlock(user)}
                        disabled={user._id === currentUserId}
                        className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded transition-colors cursor-pointer border ${
                          user._id === currentUserId
                            ? "text-gray-300 bg-gray-50 border-gray-100 cursor-not-allowed"
                            : user.isBlocked
                            ? "text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border-emerald-100"
                            : "text-amber-700 bg-amber-50 hover:bg-amber-100 border-amber-100"
                        }`}
                      >
                        {user.isBlocked ? <Unlock size={12} /> : <Lock size={12} />}
                        {user.isBlocked ? "Unblock" : "Block"}
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user)}
                        disabled={user._id === currentUserId}
                        className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded transition-colors cursor-pointer border ${
                          user._id === currentUserId
                            ? "text-gray-300 bg-gray-50 border-gray-100 cursor-not-allowed"
                            : "text-red-700 bg-red-50 hover:bg-red-100 border-red-100"
                        }`}
                      >
                        <Trash2 size={12} />
                        Delete
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold border ${
                        user.isBlocked
                          ? "bg-red-50 text-red-700 border-red-200"
                          : "bg-green-50 text-green-700 border-green-200"
                      }`}
                    >
                      {user.isBlocked ? "Blocked" : "Active"}
                    </span>
                  </td>
                </tr>
              ))}
            </Table>
          </div>

          <div className="px-4 pb-4">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCustomersPage;
