import React, { useState, useEffect } from "react";
import Table from "../../components/admin/ui/Table";
import Pagination from "../../components/admin/ui/Pagination";
import { Plus, Lock, Unlock } from "lucide-react";
import AdminService from "../../../service/AdminService";
import { toast } from "react-hot-toast";

const AdminCategoriesPage = () => {
  const [isAddPanelOpen, setIsAddPanelOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Form State
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [parent, setParent] = useState("None");

  const { getCategories, postCategory, toggleBlockCategory } = AdminService();

  const fetchCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAddCategory = async () => {
    if (!name.trim()) {
      toast.error("Category name is required");
      return;
    }
    try {
      await postCategory({
        name,
        description,
        parent,
      });
      setIsAddPanelOpen(false);
      setName("");
      setDescription("");
      setParent("None");
      fetchCategories();
      toast.success("Category added successfully!");
    } catch (error) {
      console.error("Failed to add category:", error);
      const errorMessage = error.response?.data?.message || "Failed to add category";
      toast.error(`Error: ${errorMessage}`);
    }
  };

  const handleToggleBlock = async (category) => {
    try {
      const res = await toggleBlockCategory(category._id);
      if (res.status === "success") {
        toast.success(`Category ${category.isBlocked ? "unblocked" : "blocked"} successfully!`);
        setCategories(prev =>
          prev.map(c =>
            c._id === category._id ? { ...c, isBlocked: !c.isBlocked } : c
          )
        );
      }
    } catch (error) {
      console.error("Failed to toggle category block status:", error);
      toast.error(error.response?.data?.message || "Failed to update category block status");
    }
  };

  const filteredCategories = categories.filter((category) =>
    category.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    category.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categoriesPerPage = 5;
  const totalPages = Math.max(Math.ceil(filteredCategories.length / categoriesPerPage), 1);
  const indexOfLastCategory = currentPage * categoriesPerPage;
  const indexOfFirstCategory = indexOfLastCategory - categoriesPerPage;
  const currentCategories = filteredCategories.slice(indexOfFirstCategory, indexOfLastCategory);

  const tableColumns = ["Name", "Description", "Parent Category", "Actions", "Status"];

  return (
    <div className="relative flex flex-col gap-6 h-full">
      {/* Top Actions */}
      <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
        <div className="flex gap-3 w-full sm:w-auto">
          <button className="flex-1 sm:flex-none px-4 py-2 rounded-md font-medium transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 focus:ring-[#0da461]">
            Export
          </button>
          <button className="flex-1 sm:flex-none px-4 py-2 rounded-md font-medium transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 focus:ring-[#0da461]">
            Import
          </button>
        </div>
        <button 
          onClick={() => setIsAddPanelOpen(true)}
          className="w-full sm:w-auto justify-center px-4 py-2 rounded-md font-medium transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 bg-[#0da461] hover:bg-[#0a864f] text-white focus:ring-[#0da461] flex items-center gap-2"
        >
          <Plus size={16} />
          Add Category
        </button>
      </div>

      {/* Filters Area */}
      <div className="flex flex-col md:flex-row gap-4 md:items-center">
        <div className="flex-1 w-full bg-gray-200 rounded-md p-2 flex">
          <input 
            placeholder="Search Categories" 
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            className="block w-full border-none bg-transparent px-3 py-2 text-sm placeholder-gray-500 focus:outline-none focus:ring-0"
          />
        </div>
        <button 
          onClick={() => { setSearchQuery(""); setCurrentPage(1); }}
          className="w-full md:w-auto px-4 py-2 rounded-md font-medium transition-colors duration-200 ease-in-out bg-gray-200 text-gray-700 hover:bg-gray-300"
        >
          All Categories
        </button>
      </div>

      {/* Table Area */}
      <div className="bg-white shadow-sm border border-gray-200 rounded-md">
        <div className="p-4">
          <Table
            columns={tableColumns}
            isEmpty={currentCategories.length === 0}
            emptyMessage="No categories available"
          >
            {currentCategories.map((category) => (
              <tr key={category._id} className={`border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors ${category.isBlocked ? "opacity-60 bg-gray-50/50" : ""}`}>
                <td className="px-6 py-4 font-semibold text-gray-800 text-sm">{category.name}</td>
                <td className="px-6 py-4 text-gray-500 text-sm">{category.description || "-"}</td>
                <td className="px-6 py-4 text-gray-500 text-sm">{category.parent}</td>
                <td className="px-6 py-4">
                  <button 
                    onClick={() => handleToggleBlock(category)}
                    className={`inline-flex items-center gap-1 text-sm font-medium px-2 py-1 rounded transition-colors cursor-pointer ${
                      category.isBlocked 
                        ? "text-amber-700 bg-amber-50 hover:bg-amber-100" 
                        : "text-gray-700 bg-gray-50 hover:bg-gray-100"
                    }`}
                  >
                    {category.isBlocked ? <Unlock size={14} /> : <Lock size={14} />}
                    {category.isBlocked ? "Unblock" : "Block"}
                  </button>
                </td>
                <td className="px-6 py-4">
                  <span 
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold border ${
                      category.isBlocked 
                        ? "bg-red-50 text-red-700 border-red-200" 
                        : "bg-green-50 text-green-700 border-green-200"
                    }`}
                  >
                    {category.isBlocked ? "Blocked" : "Active"}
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

      {/* Animated Slide-in Panel */}
      {isAddPanelOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/20 transition-opacity"
          onClick={() => setIsAddPanelOpen(false)}
        />
      )}

      <div 
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl transform transition-transform duration-300 ease-in-out ${
          isAddPanelOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="px-8 py-8 flex-1 overflow-y-auto mt-16">
             <div className="flex flex-col gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                  <input type="text" placeholder="Category title" value={name} onChange={(e) => setName(e.target.value)} className="block w-full rounded-md border border-gray-200 px-4 py-3 text-sm focus:border-[#0da461] focus:outline-none focus:ring-1 focus:ring-[#0da461]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea rows={4} placeholder="Category Description" value={description} onChange={(e) => setDescription(e.target.value)} className="block w-full rounded-md border border-gray-200 px-4 py-3 text-sm focus:border-[#0da461] focus:outline-none focus:ring-1 focus:ring-[#0da461]"></textarea>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Parent Category</label>
                  <select value={parent} onChange={(e) => setParent(e.target.value)} className="block w-full rounded-md border border-gray-200 px-4 py-3 text-sm focus:border-[#0da461] focus:outline-none focus:ring-1 focus:ring-[#0da461]">
                    <option>None</option>
                    {categories.filter(c => c.parent === "None").map(c => (
                      <option key={c._id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                
                <div className="flex gap-4 mt-4 justify-end">
                  <button 
                    onClick={() => setIsAddPanelOpen(false)}
                    className="px-6 py-2 rounded-md font-medium text-white bg-[#ff5252] hover:bg-[#e04848] transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#ff5252]"
                  >
                    Cancel
                  </button>
                  <button onClick={handleAddCategory} className="px-6 py-2 rounded-md font-medium text-white bg-[#0da461] hover:bg-[#0a864f] transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0da461]">
                    Add Category
                  </button>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminCategoriesPage;
