import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Loader2, Package, Clipboard, CheckCircle, Calendar, MapPin, CreditCard, ChevronDown, ChevronUp } from "lucide-react";
import OrderService from "../../../service/OrderService";
import { toast } from "react-hot-toast";
import { formatProductImage } from "../../utils/productFormatter";

const statusColors = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Processing: "bg-blue-50 text-blue-700 border-blue-200",
  Shipped: "bg-indigo-50 text-indigo-700 border-indigo-200",
  "Out for Delivery": "bg-purple-50 text-purple-700 border-purple-200",
  Delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Cancelled: "bg-rose-50 text-rose-700 border-rose-200",
  Returned: "bg-gray-50 text-gray-700 border-gray-200",
  "Failed Delivery": "bg-red-50 text-red-700 border-red-200"
};

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  // Return modal states
  const [returnModalOrderId, setReturnModalOrderId] = useState(null);
  const [returnReason, setReturnReason] = useState("Wrong Item Received");
  const [submittingReturn, setSubmittingReturn] = useState(false);

  const { getMyOrders, cancelOrder, returnOrder } = OrderService();

  const fetchOrders = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      const res = await getMyOrders();
      if (res.status === "success" && res.data) {
        const sorted = res.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setOrders(sorted);
      }
    } catch (error) {
      console.error("Failed to load customer orders:", error);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleExpand = (orderId) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
    } else {
      setExpandedOrderId(orderId);
    }
  };

  const handleCopyId = (e, id) => {
    e.stopPropagation();
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order? This will restock the items.")) return;
    try {
      setLoading(true);
      const res = await cancelOrder(orderId);
      if (res.status === "success") {
        toast.success("Order cancelled successfully!");
        await fetchOrders(false);
      }
    } catch (error) {
      console.error("Failed to cancel order:", error);
      toast.error(error.response?.data?.message || "Failed to cancel order");
    } finally {
      setLoading(false);
    }
  };

  const handleReturnSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReturn(true);
    try {
      const isDamagedOrDefective = returnReason === "Damaged Product" || returnReason === "Defective Product";
      const res = await returnOrder(returnModalOrderId, returnReason, isDamagedOrDefective);
      if (res.status === "success") {
        toast.success("Order returned successfully!");
        setReturnModalOrderId(null);
        await fetchOrders(false);
      }
    } catch (error) {
      console.error("Failed to return order:", error);
      toast.error(error.response?.data?.message || "Failed to return order");
    } finally {
      setSubmittingReturn(false);
    }
  };

  return (
    <div className="min-h-screen bg-white md:bg-[#f8f9fa] flex flex-col relative w-full">
      <div className="flex-1 max-w-6xl mx-auto w-full md:px-10 lg:px-20 py-8 bg-white md:mt-6 md:mb-10 md:rounded-xl md:shadow-sm">
        <div className="px-5 md:px-0">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">My Orders</h1>
          
          <div className="flex items-center text-xs text-gray-500 mt-2">
            <Link to="/" className="cursor-pointer hover:underline">Home</Link>
            <span className="mx-1">{'>'}</span>
            <span className="text-gray-700">Orders</span>
          </div>

          <div className="flex gap-4 mt-6 flex-wrap">
            <Link to="/profile" className="w-[48%] sm:w-auto">
              <button className="border border-gray-200 text-gray-700 px-8 py-2.5 rounded-md font-medium text-sm hover:bg-gray-50 w-full cursor-pointer">
                Profile
              </button>
            </Link>
            <Link to="/address" className="w-[48%] sm:w-auto">
              <button className="border border-gray-200 text-gray-700 px-8 py-2.5 rounded-md font-medium text-sm hover:bg-gray-50 w-full cursor-pointer">
                Address
              </button>
            </Link>
            <Link to="/orders" className="w-[48%] sm:w-auto">
              <button className="bg-[#00354B] text-white px-8 py-2.5 rounded-md font-medium text-sm w-full cursor-pointer">
                My Orders
              </button>
            </Link>
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-2 text-gray-500">
              <Loader2 className="animate-spin h-8 w-8 text-[#00354B]" />
              <span className="text-sm font-medium">Loading your orders...</span>
            </div>
          ) : orders.length === 0 ? (
            <div className="py-20 text-center flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
                <Package size={28} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">No Orders Yet</h3>
                <p className="text-sm text-gray-500 mt-1 max-w-xs mx-auto">
                  You haven't placed any orders yet. Explore our luxury collection of fragrances.
                </p>
              </div>
              <Link to="/products">
                <button className="bg-[#00354B] text-white px-6 py-2.5 rounded-md font-medium text-sm hover:bg-[#002433] transition-colors mt-2 cursor-pointer">
                  Shop Fragrances
                </button>
              </Link>
            </div>
          ) : (
            <div className="mt-8 flex flex-col gap-6">
              {orders.map((order) => {
                const isExpanded = expandedOrderId === order._id;
                const formattedDate = new Date(order.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                });

                return (
                  <div 
                    key={order._id} 
                    className="border border-gray-200 rounded-lg bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                  >
                    {/* Order Header / Summary card */}
                    <div 
                      onClick={() => toggleExpand(order._id)}
                      className="p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer select-none bg-gray-50 border-b border-gray-100"
                    >
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                            Order ID
                          </span>
                          <span className="text-xs font-semibold text-gray-800 font-mono">
                            {order._id}
                          </span>
                          <button 
                            onClick={(e) => handleCopyId(e, order._id)}
                            className="text-gray-400 hover:text-gray-600 transition-colors p-1 cursor-pointer"
                            title="Copy Order ID"
                          >
                            {copiedId === order._id ? (
                              <CheckCircle size={13} className="text-green-600" />
                            ) : (
                              <Clipboard size={13} />
                            )}
                          </button>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                          <Calendar size={13} />
                          <span>{formattedDate}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 flex-wrap sm:flex-nowrap justify-between">
                        <div className="text-left sm:text-right">
                          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                            Total Price
                          </span>
                          <span className="text-sm font-bold text-[#00354B]">
                            Rs {order.totalPrice?.toFixed(2) || "0.00"}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span 
                            className={`px-2.5 py-1 rounded text-xs font-semibold border ${
                              statusColors[order.deliveryStatus] || "bg-gray-50 text-gray-700 border-gray-200"
                            }`}
                          >
                            {order.deliveryStatus}
                          </span>
                          {isExpanded ? <ChevronUp size={18} className="text-gray-500" /> : <ChevronDown size={18} className="text-gray-500" />}
                        </div>
                      </div>
                    </div>

                    {/* Order Details (Expandable) */}
                    {isExpanded && (
                      <div className="p-5 md:p-6 border-t border-gray-100 bg-white flex flex-col gap-6">
                        {/* Products list */}
                        <div>
                          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                            Items Ordered
                          </h4>
                          <div className="flex flex-col gap-4">
                            {order.orderItems?.map((item) => {
                              const product = item.product || {};
                              return (
                                <div key={item._id || product._id} className="flex items-center gap-4 py-2 border-b border-gray-50 last:border-b-0">
                                  <div className="w-16 h-16 border border-gray-100 rounded bg-gray-50 flex items-center justify-center p-1.5 flex-shrink-0">
                                    <img 
                                      src={formatProductImage(product.images)} 
                                      alt={product.name || product.title} 
                                      className="max-h-full max-w-full object-contain"
                                    />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <h5 className="text-sm font-bold text-gray-900 truncate">
                                      {product.name || product.title}
                                    </h5>
                                    <div className="text-xs text-gray-500 mt-0.5">
                                      Quantity: <span className="font-semibold text-gray-800">{item.quantity}</span>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <span className="text-sm font-bold text-gray-900">
                                      Rs {(item.price || product.price || 0) * item.quantity}
                                    </span>
                                    <div className="text-xs text-gray-500">
                                      Rs {item.price || product.price || 0} each
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Extra order details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-4 rounded-lg border border-gray-100 text-xs">
                          {/* Shipping address summary */}
                          <div className="flex flex-col gap-2">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                              <MapPin size={12} />
                              Shipping Address
                            </span>
                            {order.shippingAddress ? (
                              <div className="text-gray-700 leading-relaxed">
                                <p className="font-bold text-gray-900">{order.shippingAddress.fullName}</p>
                                <p className="mt-0.5">{order.shippingAddress.street}</p>
                                <p>{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
                                <p className="mt-1 font-semibold text-gray-500">Phone: {order.shippingAddress.phone}</p>
                              </div>
                            ) : (
                              <p className="text-gray-500">No address attached</p>
                            )}
                          </div>

                          {/* Payment information summary */}
                          <div className="flex flex-col gap-2">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                              <CreditCard size={12} />
                              Payment Information
                            </span>
                            <div className="text-gray-700 flex flex-col gap-1">
                              <p>
                                Method: <span className="font-semibold text-gray-900">{order.paymentMethod}</span>
                              </p>
                              <p>
                                Status:{" "}
                                <span 
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                    order.paymentStatus === "Paid" 
                                      ? "bg-green-50 text-green-700 border border-green-200" 
                                      : order.paymentStatus === "Failed" 
                                      ? "bg-red-50 text-red-700 border border-red-200" 
                                      : "bg-amber-50 text-amber-700 border border-amber-200"
                                  }`}
                                >
                                  {order.paymentStatus}
                                </span>
                              </p>
                              {order.paidAt && (
                                <p className="text-gray-500 text-[11px] mt-1">
                                  Paid At: {new Date(order.paidAt).toLocaleString()}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Cancel / Return Actions */}
                        <div className="flex justify-end gap-3 mt-4 border-t border-gray-100 pt-4 flex-wrap">
                          {/* Cancel Button */}
                          {!["Delivered", "Cancelled", "Returned", "Failed Delivery"].includes(order.deliveryStatus) && (
                            <button
                              onClick={() => handleCancelOrder(order._id)}
                              className="px-5 py-2 border-2 border-red-500 text-red-500 hover:bg-red-50 rounded font-bold text-xs transition-colors cursor-pointer"
                            >
                              Cancel Order
                            </button>
                          )}

                          {/* Return Button */}
                          {order.deliveryStatus === "Delivered" && (!order.returnDetails || !order.returnDetails.isReturned) && (
                            <button
                              onClick={() => {
                                setReturnModalOrderId(order._id);
                                setReturnReason("Wrong Item Received");
                              }}
                              className="px-5 py-2 bg-[#00354B] text-white hover:bg-[#002433] rounded font-bold text-xs transition-colors cursor-pointer"
                            >
                              Return Order
                            </button>
                          )}

                          {/* Show Return status if returned */}
                          {order.returnDetails && order.returnDetails.isReturned && (
                            <div className="text-xs text-gray-500 bg-gray-50 border border-gray-200 px-4 py-2.5 rounded-lg flex flex-col gap-1 w-full sm:w-auto">
                              <span className="font-bold text-gray-700 uppercase tracking-wider text-[10px] text-red-600 block">Returned Details</span>
                              <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-1 text-xs">
                                <span className="text-gray-400">Reason:</span>
                                <span className="font-semibold text-gray-800">{order.returnDetails.returnReason}</span>
                                <span className="text-gray-400">Status:</span>
                                <span className="font-bold text-green-600">{order.returnDetails.returnStatus}</span>
                                {order.returnDetails.returnedAt && (
                                  <>
                                    <span className="text-gray-400">Date:</span>
                                    <span className="font-semibold text-gray-800">{new Date(order.returnDetails.returnedAt).toLocaleDateString()}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Return Modal */}
      {returnModalOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full border border-gray-100 shadow-xl flex flex-col gap-4">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Return Order</h3>
              <p className="text-xs text-gray-500 mt-1">
                Please specify the reason and condition of your return.
              </p>
            </div>
            
            <form onSubmit={handleReturnSubmit} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-700">Reason for Return</label>
                <select
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  className="w-full border border-gray-300 rounded p-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#00354B]"
                >
                  <option value="Wrong Item Received">Wrong Item Received</option>
                  <option value="Damaged Product">Damaged Product (Item is broken/cracked)</option>
                  <option value="Defective Product">Defective Product (Sprayer not working, etc.)</option>
                  <option value="Item Not as Described">Item Not as Described</option>
                  <option value="Size/Color Mismatch">Size/Color Mismatch</option>
                  <option value="Other">Other</option>
                </select>
              </div>



              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setReturnModalOrderId(null)}
                  className="px-4 py-2 border border-gray-200 text-gray-600 hover:bg-gray-50 rounded text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReturn}
                  className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-bold flex items-center gap-1.5 disabled:bg-red-400 cursor-pointer"
                >
                  {submittingReturn && <Loader2 className="animate-spin h-3.5 w-3.5" />}
                  Submit Return
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
