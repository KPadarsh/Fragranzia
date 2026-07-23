import React, { useState } from "react";
import { Link } from "react-router-dom";

import Table from "../../components/admin/ui/Table";
import Pagination from "../../components/admin/ui/Pagination";
import { Plus, Edit, Trash2, X, UploadCloud, Lock, Unlock } from "lucide-react";
import AdminService from "../../../service/AdminService";
import { BASE_URL } from "@/axios";
import { toast } from "react-hot-toast";

const AdminProductsPage = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { getProduct, postProduct, putProduct, deleteProduct, getCategories, toggleBlockProduct } = AdminService();

  // Dialog and panel states
  const [productToDelete, setProductToDelete] = useState(null);
  const [isEditPanelOpen, setIsEditPanelOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editFormData, setEditFormData] = useState({
    title: "",
    price: "",
    salePrice: "",
    quantity: "",
    tags: "",
    category: "",
    offer: "",
    description: "",
  });
  const [editHasVariants, setEditHasVariants] = useState(true);
  const [editImages, setEditImages] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const editFileInputRef = React.useRef(null);

  const handleEditUploadClick = () => {
    editFileInputRef.current?.click();
  };

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const res = await getProduct();
      if (res.status === "success") {
        setProducts(res.data);
      }
    } catch (error) {
      console.error("Failed to fetch products", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (error) {
      console.error("Failed to fetch categories", error);
    }
  };

  React.useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const handleDeleteProduct = async (productId) => {
    try {
      const res = await deleteProduct(productId);
      if (res.status === "success") {
        toast.success("Product deleted successfully!");
        fetchProducts();
      } else {
        toast.error("Failed to delete product.");
      }
      setProductToDelete(null);
    } catch (error) {
      console.error("Failed to delete product", error);
      toast.error(error.response?.data?.message || "Failed to delete product");
      setProductToDelete(null);
    }
  };

  const handleToggleBlock = async (product) => {
    try {
      const res = await toggleBlockProduct(product._id);
      if (res.status === "success") {
        toast.success(`Product ${product.isBlocked ? "unblocked" : "blocked"} successfully!`);
        setProducts(prevProducts =>
          prevProducts.map(p =>
            p._id === product._id ? { ...p, isBlocked: !p.isBlocked } : p
          )
        );
      }
    } catch (error) {
      console.error("Failed to toggle block status:", error);
      toast.error(error.response?.data?.message || "Failed to update block status");
    }
  };

  const handleToggleStock = async (product) => {
    const currentQuantity = product.quantity || 0;
    const newQuantity = currentQuantity > 0 ? 0 : 10;
    try {
      const res = await putProduct(product._id, { quantity: newQuantity });
      if (res.status === "success") {
        toast.success("Product stock status updated!");
        fetchProducts();
      }
    } catch (error) {
      console.error("Failed to toggle stock status", error);
      toast.error(error.response?.data?.message || "Failed to update stock status.");
    }
  };

  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setEditFormData({
      title: product.title || "",
      price: product.price || "",
      salePrice: product.salePrice || "0",
      quantity: product.quantity || "0",
      tags: product.tags ? product.tags.join(", ") : "",
      category: product.category?._id || product.category || "",
      offer: product.offer || "",
      description: product.description || "",
    });
    setEditHasVariants(product.hasVariants !== false);
    setEditImages([]);
    setIsEditPanelOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formattedTags = editFormData.tags
      ? editFormData.tags.split(",").map((tag) => tag.trim()).filter(Boolean)
      : [];

    const formDataToSend = new FormData();
    formDataToSend.append("title", editFormData.title);
    formDataToSend.append("price", Number(editFormData.price));
    formDataToSend.append("salePrice", Number(editFormData.salePrice));
    formDataToSend.append("quantity", Number(editFormData.quantity));
    formDataToSend.append("category", editFormData.category);
    formDataToSend.append("description", editFormData.description);
    formDataToSend.append("hasVariants", editHasVariants);
    formDataToSend.append("offer", editFormData.offer);

    formattedTags.forEach((tag) => {
      formDataToSend.append("tags", tag);
    });

    if (editImages.length > 0) {
      editImages.forEach((img) => {
        formDataToSend.append("images", img);
      });
    }

    try {
      await putProduct(editingProduct._id, formDataToSend);
      toast.success("Product updated successfully!");
      setIsEditPanelOpen(false);
      setEditingProduct(null);
      fetchProducts();
    } catch (error) {
      console.error("Failed to update product", error);
      toast.error(error.response?.data?.message || "Failed to update product");
    } finally {
      setIsSubmitting(false);
    }
  };

  const categoryOptions = [
    { label: "All Categories", value: "all" },
    ...categories.map((c) => ({ label: c.name, value: c._id })),
  ];

  const statusOptions = [
    { label: "Any Variant Status", value: "any" },
    { label: "Active", value: "active" },
    { label: "Inactive", value: "inactive" },
  ];

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === "all" ||
      product.category?._id === selectedCategory ||
      product.category === selectedCategory ||
      product.category?.name === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const productsPerPage = 5;
  const totalPages = Math.max(Math.ceil(filteredProducts.length / productsPerPage), 1);
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);

  const tableColumns = [
    "Product Name",
    "Category",
    "Variants",
    "Price",
    "Sale Price",
    "Stock",
    "Actions",
    "Status",
  ];

  return (
    <div className="flex flex-col gap-6 relative">
      {/* Top Actions */}
      <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
        <div className="flex gap-3 w-full sm:w-auto">
          <button className="flex-1 sm:flex-none px-4 py-2 rounded-md font-medium transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 focus:ring-[#0da461]">Export</button>
          <button className="flex-1 sm:flex-none px-4 py-2 rounded-md font-medium transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 focus:ring-[#0da461]">Import</button>
        </div>
        <Link to="/admin/products/add-products" className="w-full sm:w-auto justify-center px-4 py-2 rounded-md font-medium transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 bg-[#0da461] hover:bg-[#0a864f] text-white focus:ring-[#0da461] flex items-center gap-2">
          <Plus size={16} />
          Add Product
        </Link>
      </div>

      {/* Filters Area */}
      <div className="bg-white rounded-md p-4 flex flex-col md:flex-row gap-4 md:items-center shadow-sm border border-gray-200">
        <div className="flex-1 w-full">
          <input 
            placeholder="Search Products..." 
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            className="block w-full rounded-md border border-gray-300 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-[#0da461] focus:outline-none focus:ring-1 focus:ring-[#0da461] sm:text-sm"
          />
        </div>
        <div className="w-full md:w-48">
          <select 
            value={selectedCategory}
            onChange={(e) => { setSelectedCategory(e.target.value); setCurrentPage(1); }}
            className="block w-full rounded-md border border-gray-300 bg-white px-3 py-2 shadow-sm focus:border-[#0da461] focus:outline-none focus:ring-1 focus:ring-[#0da461] sm:text-sm"
          >
            {categoryOptions.map((option, index) => (
              <option key={index} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
        <div className="w-full md:w-48">
          <select 
            defaultValue="any"
            className="block w-full rounded-md border border-gray-300 bg-white px-3 py-2 shadow-sm focus:border-[#0da461] focus:outline-none focus:ring-1 focus:ring-[#0da461] sm:text-sm"
          >
            {statusOptions.map((option, index) => (
              <option key={index} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
        <button 
          onClick={() => {
            setSelectedCategory("all");
            setSearchQuery("");
            setCurrentPage(1);
          }}
          className="w-full md:w-auto px-4 py-2 rounded-md font-medium transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 bg-gray-200 hover:bg-gray-300 text-gray-800 focus:ring-gray-400"
        >
          Reset Filters
        </button>
      </div>

      {/* Table Area */}
      <div className="bg-white shadow-sm border border-gray-200 rounded-md">
        <div className="p-4">
          <Table
            columns={tableColumns}
            isEmpty={currentProducts.length === 0}
            emptyMessage={isLoading ? "Loading products..." : "No products available"}
          >
            {currentProducts.map((product) => (
              <tr key={product._id} className={`border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors ${product.isBlocked ? "opacity-60 bg-gray-50/50" : ""}`}>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-md border border-gray-200 bg-gray-100">
                      {product.images && product.images.length > 0 ? (
                        <img 
                          src={product.images[0].startsWith('http') ? product.images[0] : `${BASE_URL}/${product.images[0].replace(/\\/g, '/')}`} 
                          alt={product.title} 
                          className="h-full w-full object-cover" 
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">No Img</div>
                      )}
                    </div>
                    <span className="font-medium text-gray-900">{product.title}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-600 capitalize">{product.category?.name || product.category}</td>
                <td className="px-6 py-4 text-gray-600">{product.hasVariants ? "Yes" : "No"}</td>
                <td className="px-6 py-4 text-gray-600">${product.price?.toFixed(2)}</td>
                <td className="px-6 py-4 text-gray-600">{product.salePrice ? `$${product.salePrice.toFixed(2)}` : "-"}</td>
                <td className="px-6 py-4 text-gray-600">{product.quantity}</td>
                <td className="px-6 py-4">
                  <div className="flex gap-2 flex-wrap">
                    <button 
                      onClick={() => handleOpenEdit(product)}
                      className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm font-medium px-2 py-1 rounded bg-blue-50 hover:bg-blue-100 transition-colors cursor-pointer"
                    >
                      <Edit size={14} />
                      Edit
                    </button>
                    <button 
                      onClick={() => handleToggleBlock(product)}
                      className={`inline-flex items-center gap-1 text-sm font-medium px-2 py-1 rounded transition-colors cursor-pointer ${
                        product.isBlocked 
                          ? "text-amber-700 bg-amber-50 hover:bg-amber-100" 
                          : "text-gray-700 bg-gray-50 hover:bg-gray-100"
                      }`}
                    >
                      {product.isBlocked ? <Unlock size={14} /> : <Lock size={14} />}
                      {product.isBlocked ? "Unblock" : "Block"}
                    </button>
                    <button 
                      onClick={() => setProductToDelete(product)}
                      className="inline-flex items-center gap-1 text-red-600 hover:text-red-800 text-sm font-medium px-2 py-1 rounded bg-red-50 hover:bg-red-100 transition-colors cursor-pointer"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-1 items-start">
                    <span 
                      onClick={() => handleToggleStock(product)}
                      className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium cursor-pointer transition-colors duration-150 ${
                        product.quantity > 0 
                          ? "bg-green-100 text-green-700 hover:bg-green-200" 
                          : "bg-red-100 text-red-700 hover:bg-red-200"
                      }`}
                      title="Click to toggle stock status"
                    >
                      {product.quantity > 0 ? "In Stock" : "Out of Stock"}
                    </span>
                    {product.isBlocked && (
                      <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-bold bg-amber-100 text-amber-800 uppercase tracking-wider">
                        Blocked
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        </div>
        
        {/* Pagination is directly attached or inside the container, matching screenshot style */}
        <div className="px-4 pb-4">
           <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {productToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm transition-opacity">
          <div className="bg-white rounded-lg max-w-md w-full p-6 shadow-2xl transform transition-all border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Product</h3>
            <p className="text-sm text-gray-500 mb-6">
              Are you sure you want to delete <span className="font-semibold text-gray-800">"{productToDelete.title}"</span>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setProductToDelete(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#0da461]"
              >
                Cancel
              </button>
              <button 
                onClick={() => handleDeleteProduct(productToDelete._id)}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Animated Slide-in Panel for Editing Product */}
      {isEditPanelOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity duration-300"
          onClick={() => {
            setIsEditPanelOpen(false);
            setEditingProduct(null);
          }}
        />
      )}

      <div 
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-xl bg-white shadow-2xl transform transition-transform duration-300 ease-in-out ${
          isEditPanelOpen ? "translate-x-0" : "translate-x-full"
        } flex flex-col h-full`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div>
            <h3 className="text-lg font-bold text-gray-800">Edit Product</h3>
            <p className="text-xs text-gray-500">Update product information and images</p>
          </div>
          <button 
            onClick={() => {
              setIsEditPanelOpen(false);
              setEditingProduct(null);
            }}
            className="p-1 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleEditSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Product Title</label>
              <input 
                type="text" 
                required
                value={editFormData.title}
                onChange={(e) => setEditFormData({...editFormData, title: e.target.value})}
                className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm placeholder-gray-400 shadow-sm focus:border-[#0da461] focus:outline-none focus:ring-1 focus:ring-[#0da461]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Category</label>
              <select 
                required
                value={editFormData.category}
                onChange={(e) => setEditFormData({...editFormData, category: e.target.value})}
                className="block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-[#0da461] focus:outline-none focus:ring-1 focus:ring-[#0da461]"
              >
                <option value="">Select Category</option>
                {categories.filter(c => !c.isBlocked).map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Price ($)</label>
              <input 
                type="number" 
                required
                min="0"
                step="0.01"
                value={editFormData.price}
                onChange={(e) => setEditFormData({...editFormData, price: e.target.value})}
                className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm placeholder-gray-400 shadow-sm focus:border-[#0da461] focus:outline-none focus:ring-1 focus:ring-[#0da461]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Sale Price ($)</label>
              <input 
                type="number" 
                min="0"
                step="0.01"
                value={editFormData.salePrice}
                onChange={(e) => setEditFormData({...editFormData, salePrice: e.target.value})}
                className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm placeholder-gray-400 shadow-sm focus:border-[#0da461] focus:outline-none focus:ring-1 focus:ring-[#0da461]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Quantity</label>
              <input 
                type="number" 
                required
                min="0"
                value={editFormData.quantity}
                onChange={(e) => setEditFormData({...editFormData, quantity: e.target.value})}
                className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm placeholder-gray-400 shadow-sm focus:border-[#0da461] focus:outline-none focus:ring-1 focus:ring-[#0da461]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Offer Label</label>
              <input 
                type="text" 
                placeholder="e.g. 10% OFF"
                value={editFormData.offer}
                onChange={(e) => setEditFormData({...editFormData, offer: e.target.value})}
                className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm placeholder-gray-400 shadow-sm focus:border-[#0da461] focus:outline-none focus:ring-1 focus:ring-[#0da461]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Tags (Comma-separated)</label>
              <input 
                type="text" 
                placeholder="tag1, tag2, tag3"
                value={editFormData.tags}
                onChange={(e) => setEditFormData({...editFormData, tags: e.target.value})}
                className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm placeholder-gray-400 shadow-sm focus:border-[#0da461] focus:outline-none focus:ring-1 focus:ring-[#0da461]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Description</label>
            <textarea 
              rows={4}
              value={editFormData.description}
              onChange={(e) => setEditFormData({...editFormData, description: e.target.value})}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm placeholder-gray-400 shadow-sm focus:border-[#0da461] focus:outline-none focus:ring-1 focus:ring-[#0da461]"
            />
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-gray-600">Product Has Variants?</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                className="sr-only" 
                checked={editHasVariants}
                onChange={() => setEditHasVariants(!editHasVariants)}
              />
              <div className={`w-11 h-6 rounded-full transition-colors ${editHasVariants ? "bg-[#0da461]" : "bg-gray-300"}`} />
              <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${editHasVariants ? "translate-x-5" : ""}`} />
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-2">Product Images</label>
            <div className="flex gap-2 flex-wrap mb-4">
              {editingProduct && editingProduct.images && editingProduct.images.length > 0 ? (
                editingProduct.images.map((img, idx) => (
                  <div key={idx} className="relative group h-16 w-16 overflow-hidden rounded-md border border-gray-200 bg-gray-50 shadow-sm">
                    <img 
                      src={img.startsWith('http') ? img : `${BASE_URL}/${img.replace(/\\/g, '/')}`} 
                      alt="Product Preview" 
                      className="h-full w-full object-cover" 
                    />
                  </div>
                ))
              ) : (
                <div className="text-xs text-gray-400 italic">No existing images</div>
              )}
            </div>

            <div 
              onClick={handleEditUploadClick}
              className="border-2 border-dashed border-gray-300 hover:border-[#0da461] rounded-lg p-6 flex flex-col items-center justify-center text-center cursor-pointer bg-gray-50 hover:bg-green-50/20 transition-all duration-200 group"
            >
              <input 
                type="file" 
                multiple 
                ref={editFileInputRef}
                onChange={(e) => setEditImages(Array.from(e.target.files))}
                className="hidden"
                accept="image/*"
              />
              <UploadCloud size={32} className="text-gray-400 group-hover:text-[#0da461] mb-2 transition-colors duration-200" />
              <span className="text-sm font-medium text-gray-700 group-hover:text-[#0da461] transition-colors duration-200">
                Click to upload new images
              </span>
              <span className="text-xs text-gray-400 mt-1">
                Upload new images to replace existing ones
              </span>
            </div>

            {/* Preview of NEWLY selected images */}
            {editImages.length > 0 && (
              <div className="mt-4">
                <span className="text-xs font-semibold text-gray-500 uppercase block mb-2">New Images to Upload</span>
                <div className="flex gap-2 flex-wrap">
                  {editImages.map((file, idx) => {
                    const previewUrl = URL.createObjectURL(file);
                    return (
                      <div key={idx} className="relative group h-16 w-16 overflow-hidden rounded-md border border-gray-200 bg-white shadow-sm transition-transform duration-150 hover:scale-[1.02]">
                        <img 
                          src={previewUrl} 
                          alt="New preview" 
                          className="h-full w-full object-cover"
                          onLoad={() => URL.revokeObjectURL(previewUrl)}
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditImages(prev => prev.filter((_, i) => i !== idx));
                          }}
                          className="absolute top-1 right-1 p-0.5 bg-red-600 text-white rounded-full opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-150 shadow"
                          title="Remove image"
                        >
                          <X size={10} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-4 pt-4 border-t border-gray-100 justify-end">
            <button 
              type="button"
              onClick={() => {
                setIsEditPanelOpen(false);
                setEditingProduct(null);
              }}
              className="px-6 py-2 rounded-md font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors focus:outline-none"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={isSubmitting}
              className={`px-6 py-2 rounded-md font-medium text-white ${
                isSubmitting ? "bg-gray-400 cursor-not-allowed" : "bg-[#0da461] hover:bg-[#0a864f]"
              } transition-colors focus:outline-none`}
            >
              {isSubmitting ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminProductsPage;
