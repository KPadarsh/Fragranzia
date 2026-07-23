import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  Plus, 
  Search, 
  RotateCw, 
  Eye, 
  Copy, 
  Check, 
  X, 
  Calendar, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  CreditCard, 
  Truck, 
  ChevronRight,
  Package
} from "lucide-react";
import AdminService from "../../../service/AdminService";
import { BASE_URL } from "@/axios";
import { toast } from "react-hot-toast";
import Pagination from "../../components/admin/ui/Pagination";

const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState("All");
  const [lastSync, setLastSync] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  
  // Drawer/Modal State for Order Details
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const { getOrders, updateDeliveryStatus } = AdminService();

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const response = await getOrders();
      if (response && response.data) {
        setOrders(response.data);
        setFilteredOrders(response.data);
      } else {
        setOrders([]);
        setFilteredOrders([]);
      }
      setLastSync(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Filter and Search logic
  useEffect(() => {
    let result = orders;

    // Apply Status Filter
    if (selectedStatusFilter !== "All") {
      result = result.filter(order => order.deliveryStatus === selectedStatusFilter);
    }

    // Apply Search Query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(order => {
        const orderIdMatch = order._id.toLowerCase().includes(query);
        const customerNameMatch = order.user?.name?.toLowerCase().includes(query);
        const customerEmailMatch = order.user?.email?.toLowerCase().includes(query);
        const productMatch = order.orderItems.some(item => 
          item.product?.title?.toLowerCase().includes(query)
        );
        return orderIdMatch || customerNameMatch || customerEmailMatch || productMatch;
      });
    }

    setFilteredOrders(result);
    setCurrentPage(1);
  }, [searchQuery, selectedStatusFilter, orders]);

  // Handle status update
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const response = await updateDeliveryStatus(orderId, newStatus);
      if (response && response.data) {
        // Update local state
        const updatedOrder = response.data;
        setOrders(prevOrders => 
          prevOrders.map(order => order._id === orderId ? updatedOrder : order)
        );
        
        // If the updated order is currently selected in the details drawer, update it too
        if (selectedOrder && selectedOrder._id === orderId) {
          setSelectedOrder(updatedOrder);
        }
        toast.success(`Order status updated to "${newStatus}"`);
      }
    } catch (error) {
      console.error("Failed to update order status:", error);
      toast.error(error.response?.data?.message || "Failed to update status");
    }
  };

  // Copy Order ID to Clipboard helper
  const handleCopyId = (id) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    toast.success("Order ID copied to clipboard!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Format date helper
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Get status badge colors
  const getStatusColorClass = (status) => {
    switch (status) {
      case "Pending":
        return "bg-amber-50 text-amber-700 border-amber-200 focus:ring-amber-500";
      case "Processing":
        return "bg-blue-50 text-blue-700 border-blue-200 focus:ring-blue-500";
      case "Shipped":
        return "bg-indigo-50 text-indigo-700 border-indigo-200 focus:ring-indigo-500";
      case "Out for Delivery":
        return "bg-purple-50 text-purple-700 border-purple-200 focus:ring-purple-500";
      case "Delivered":
        return "bg-green-50 text-green-700 border-green-200 focus:ring-green-500";
      case "Failed Delivery":
        return "bg-rose-100 text-rose-800 border-rose-200 focus:ring-rose-500";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200 focus:ring-gray-500";
    }
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map(part => part[0])
      .join("")
      .substring(0, 2)
      .toUpperCase();
  };

  const formatImage = (path) => {
    if (!path) return "/placeholder-product.png";
    if (path.startsWith("http")) return path;
    return `${BASE_URL}/${path.replace(/\\/g, "/")}`;
  };

  const statuses = [
    "Pending",
    "Processing",
    "Shipped",
    "Out for Delivery",
    "Delivered",
    "Failed Delivery"
  ];

  const ordersPerPage = 5;
  const totalPages = Math.max(Math.ceil(filteredOrders.length / ordersPerPage), 1);
  const indexOfLastOrder = currentPage * ordersPerPage;
  const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;
  const currentOrders = filteredOrders.slice(indexOfFirstOrder, indexOfLastOrder);

  return (
    <div className="flex flex-col gap-6 relative h-full">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Order Management</h1>
          <p className="text-sm text-gray-500 mt-1">
            Monitor, track, and update customer orders dynamically
          </p>
        </div>
        <div className="flex items-center gap-2 self-end sm:self-auto text-xs text-gray-500 bg-white px-3 py-1.5 rounded-md border border-gray-200 shadow-sm">
          <RotateCw 
            size={14} 
            className={`cursor-pointer hover:text-green-600 transition-colors ${isLoading ? "animate-spin" : ""}`}
            onClick={fetchOrders}
          />
          <span>Last sync: {lastSync || "never"}</span>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-4 bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search Orders by Order ID, Customer Name, or Product Title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-[#0da461] focus:border-[#0da461]"
          />
        </div>

        {/* Status Quick Filters */}
        <div className="flex flex-wrap gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <button
            onClick={() => setSelectedStatusFilter("All")}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              selectedStatusFilter === "All"
                ? "bg-[#0da461] text-white border-[#0da461]"
                : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
            }`}
          >
            All Orders
          </button>
          {statuses.map(status => (
            <button
              key={status}
              onClick={() => setSelectedStatusFilter(status)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                selectedStatusFilter === status
                  ? "bg-[#0da461] text-white border-[#0da461]"
                  : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden flex-1">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm text-gray-500">
            <thead className="bg-gray-50 text-xs font-semibold uppercase text-gray-700 border-b border-gray-200">
              <tr>
                <th scope="col" className="px-6 py-4">Order ID</th>
                <th scope="col" className="px-6 py-4">Customer</th>
                <th scope="col" className="px-6 py-4">Date</th>
                <th scope="col" className="px-6 py-4">Product Details</th>
                <th scope="col" className="px-6 py-4">Actions</th>
                <th scope="col" className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <RotateCw className="h-8 w-8 animate-spin text-[#0da461]" />
                      <span>Loading orders...</span>
                    </div>
                  </td>
                </tr>
              ) : currentOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Package className="h-8 w-8 text-gray-300" />
                      <span>No orders found matching the criteria.</span>
                    </div>
                  </td>
                </tr>
              ) : (
                currentOrders.map(order => {
                  const firstItem = order.orderItems[0];
                  const hasMoreItems = order.orderItems.length > 1;
                  
                  return (
                    <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                      {/* Order ID */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span 
                            onClick={() => { setSelectedOrder(order); setIsDrawerOpen(true); }}
                            className="font-mono text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 hover:text-green-700 px-2 py-1 rounded cursor-pointer transition-colors"
                          >
                            #{order._id.substring(0, 8).toUpperCase()}
                          </span>
                          <button 
                            onClick={() => handleCopyId(order._id)}
                            className="text-gray-400 hover:text-gray-600 transition-colors"
                            title="Copy Full ID"
                          >
                            {copiedId === order._id ? (
                              <Check size={12} className="text-green-600" />
                            ) : (
                              <Copy size={12} />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Customer info */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-green-100 text-[#0da461] border border-green-200 flex items-center justify-center font-bold text-xs flex-shrink-0">
                            {getInitials(order.user?.name || order.shippingAddress?.fullName)}
                          </div>
                          <div>
                            <div className="font-semibold text-gray-800 text-xs">
                              {order.shippingAddress?.fullName || order.user?.name || "Guest Customer"}
                            </div>
                            <div className="text-[10px] text-gray-500 mt-0.5 font-medium">
                              Phone: {order.shippingAddress?.phone || "No Phone"}
                            </div>
                            <div className="text-[10px] text-gray-400 font-mono">
                              {order.user?.email || "No Email"}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Order Date */}
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-600">
                        {formatDate(order.createdAt)}
                      </td>

                      {/* Product Details */}
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-2 max-w-xs">
                          {order.orderItems && order.orderItems.length > 0 ? (
                            order.orderItems.map((item, idx) => (
                              <div key={item._id || idx} className="flex items-center gap-2 border-b border-gray-100 last:border-0 pb-1.5 last:pb-0">
                                <img
                                  src={formatImage(item.product?.images?.[0])}
                                  alt={item.product?.title || "Product"}
                                  className="h-8 w-8 rounded border border-gray-200 object-cover bg-gray-50 flex-shrink-0"
                                />
                                <div className="min-w-0 text-[10px] flex-1">
                                  <div className="font-semibold text-gray-800 truncate" title={item.product?.title || "Product"}>
                                    {item.product?.title || "Deleted Product"}
                                  </div>
                                  <div className="text-gray-400">
                                    Qty: <span className="font-medium text-gray-700">{item.quantity}</span> | ₹{item.price}
                                  </div>
                                </div>
                              </div>
                            ))
                          ) : (
                            <span className="text-xs text-gray-400">No items</span>
                          )}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => { setSelectedOrder(order); setIsDrawerOpen(true); }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold border border-gray-200 text-gray-700 bg-white hover:bg-gray-50 hover:text-green-700 shadow-sm transition-all"
                        >
                          <Eye size={12} />
                          Show Details
                        </button>
                      </td>

                      {/* Status select */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="relative inline-block w-40">
                          <select
                            value={order.deliveryStatus}
                            onChange={(e) => handleStatusChange(order._id, e.target.value)}
                            className={`w-full text-xs font-bold py-1.5 pl-3 pr-8 rounded-full border shadow-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-1 appearance-none transition-all ${getStatusColorClass(
                              order.deliveryStatus
                            )}`}
                          >
                            {statuses.map(st => (
                              <option key={st} value={st} className="bg-white text-gray-800 font-normal">
                                {st}
                              </option>
                            ))}
                          </select>
                          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                            <svg className="fill-current h-3 w-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                              <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                            </svg>
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="px-4 pb-4">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      </div>

      {/* Side Slide-over Drawer for Order Details */}
      {isDrawerOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/30 transition-opacity backdrop-blur-sm"
          onClick={() => setIsDrawerOpen(false)}
        />
      )}

      <div 
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-lg bg-white shadow-2xl transform transition-transform duration-300 ease-in-out ${
          isDrawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {selectedOrder && (
          <div className="flex h-full flex-col bg-white">
            {/* Drawer Header */}
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-gray-800 flex items-center gap-1.5">
                  Order Details
                  <span className="font-mono text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                    #{selectedOrder._id.substring(0, 8).toUpperCase()}
                  </span>
                </h2>
                <p className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                  <Calendar size={10} />
                  Placed on {formatDate(selectedOrder.createdAt)}
                </p>
              </div>
              <button 
                onClick={() => setIsDrawerOpen(false)}
                className="h-7 w-7 rounded-full hover:bg-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Status Update Quick Bar */}
              <div className="p-4 bg-green-50 border border-green-100 rounded-lg">
                <label className="block text-xs font-semibold text-[#0da461] mb-1.5">Update Delivery Status</label>
                <div className="relative">
                  <select
                    value={selectedOrder.deliveryStatus}
                    onChange={(e) => handleStatusChange(selectedOrder._id, e.target.value)}
                    className={`w-full text-xs font-bold py-2 pl-3 pr-10 rounded-md border shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-1 appearance-none transition-all ${getStatusColorClass(
                      selectedOrder.deliveryStatus
                    )}`}
                  >
                    {statuses.map(st => (
                      <option key={st} value={st} className="bg-white text-gray-800 font-normal">
                        {st}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                      <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Customer Info Section */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5 border-b border-gray-100 pb-1.5">
                  <User size={12} className="text-gray-400" />
                  Customer Information
                </h3>
                <div className="bg-gray-50 rounded-lg p-3 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Name</span>
                    <span className="font-semibold text-gray-800">{selectedOrder.shippingAddress?.fullName || selectedOrder.user?.name || "Guest Customer"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Email</span>
                    <span className="font-semibold text-gray-800 flex items-center gap-1">
                      <Mail size={10} className="text-gray-400" />
                      {selectedOrder.user?.email || "No Email"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Phone</span>
                    <span className="font-semibold text-gray-800 flex items-center gap-1">
                      <Phone size={10} className="text-gray-400" />
                      {selectedOrder.shippingAddress?.phone || "No Phone"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Shipping Address Section */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5 border-b border-gray-100 pb-1.5">
                  <MapPin size={12} className="text-gray-400" />
                  Shipping Address
                </h3>
                <div className="bg-gray-50 rounded-lg p-3 text-xs leading-relaxed text-gray-700 space-y-1">
                  <div className="font-semibold text-gray-800">{selectedOrder.shippingAddress?.fullName}</div>
                  <div>{selectedOrder.shippingAddress?.street}</div>
                  {selectedOrder.shippingAddress?.landmark && (
                    <div className="text-gray-400 italic">Landmark: {selectedOrder.shippingAddress.landmark}</div>
                  )}
                  <div>
                    {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} - {selectedOrder.shippingAddress?.pincode}
                  </div>
                  <div className="font-medium text-gray-600">{selectedOrder.shippingAddress?.country}</div>
                </div>
              </div>

              {/* Items Section */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5 border-b border-gray-100 pb-1.5">
                  <Package size={12} className="text-gray-400" />
                  Ordered Items
                </h3>
                <div className="divide-y divide-gray-100 border border-gray-100 rounded-lg overflow-hidden bg-white">
                  {selectedOrder.orderItems.map((item, index) => (
                    <div key={index} className="p-3 flex items-center gap-3 hover:bg-gray-50 transition-colors">
                      <img
                        src={formatImage(item.product?.images?.[0])}
                        alt={item.product?.title || "Product"}
                        className="h-12 w-12 rounded object-cover border border-gray-100 bg-gray-50"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-semibold text-gray-800 truncate">
                          {item.product?.title || "Deleted Product"}
                        </h4>
                        <p className="text-[10px] text-gray-400 mt-0.5">
                          ₹{item.price} × {item.quantity}
                        </p>
                      </div>
                      <div className="text-xs font-bold text-gray-800">
                        ₹{item.price * item.quantity}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Section */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5 border-b border-gray-100 pb-1.5">
                  <CreditCard size={12} className="text-gray-400" />
                  Payment Details
                </h3>
                <div className="bg-gray-50 rounded-lg p-3 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Payment Method</span>
                    <span className="font-semibold text-gray-800">{selectedOrder.paymentMethod}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Payment Status</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      selectedOrder.paymentStatus === "Paid"
                        ? "bg-green-50 text-green-700 border-green-200"
                        : selectedOrder.paymentStatus === "Failed"
                        ? "bg-red-50 text-red-700 border-red-200"
                        : "bg-amber-50 text-amber-700 border-amber-200"
                    }`}>
                      {selectedOrder.paymentStatus}
                    </span>
                  </div>
                  {selectedOrder.paymentDetails?.transactionId && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">Transaction ID</span>
                      <span className="font-mono font-semibold text-gray-700">{selectedOrder.paymentDetails.transactionId}</span>
                    </div>
                  )}
                  {selectedOrder.paidAt && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">Paid At</span>
                      <span className="font-semibold text-gray-800">{formatDate(selectedOrder.paidAt)}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Order Return Details (if any) */}
              {selectedOrder.returnDetails && selectedOrder.returnDetails.isReturned && (
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-red-700 uppercase tracking-wider flex items-center gap-1.5 border-b border-red-100 pb-1.5">
                    <X size={12} className="text-red-400" />
                    Return Request Details
                  </h3>
                  <div className="bg-red-50 border border-red-100 rounded-lg p-3 space-y-2 text-xs text-red-800">
                    <div className="flex justify-between">
                      <span>Reason</span>
                      <span className="font-semibold">{selectedOrder.returnDetails.returnReason}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Status</span>
                      <span className="font-semibold">{selectedOrder.returnDetails.returnStatus}</span>
                    </div>
                    {selectedOrder.returnDetails.returnedAt && (
                      <div className="flex justify-between">
                        <span>Actioned At</span>
                        <span>{formatDate(selectedOrder.returnDetails.returnedAt)}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Drawer Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 font-semibold">Total Price</span>
                <span className="font-bold text-gray-800 text-base">₹{selectedOrder.totalPrice}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 font-semibold">Balance Total</span>
                <span className="font-bold text-[#0da461] text-base">₹{selectedOrder.balanceTotal}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOrdersPage;
