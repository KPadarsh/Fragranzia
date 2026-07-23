import React, { useState, useEffect, useContext } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { Home, Building2, MapPin, CheckCircle, AlertCircle } from "lucide-react";
import { CartContext } from "../../context/cart/CartContext";
import AddressService from "../../../service/AddressService";
import OrderService from "../../../service/OrderService";
import { toast } from "react-hot-toast";

const PaymentPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartItems = [], updateQuantity = () => {}, removeFromCart = () => {}, clearCart = () => {} } = useContext(CartContext) || {};
  
  // Checkout flow: either direct item checkout or full cart checkout
  const checkoutItem = location.state?.checkoutItem;
  const isDirectCheckout = !!checkoutItem;

  // Address states
  const [primaryAddress, setPrimaryAddress] = useState(null);
  const [loadingAddresses, setLoadingAddresses] = useState(true);

  // Payment states: "gpay", "cod", "paytm", "card", "netbanking"
  const [paymentMethod, setPaymentMethod] = useState("gpay");

  // Direct checkout quantity state
  const [directQuantity, setDirectQuantity] = useState(checkoutItem?.quantity || 1);

  // Credit Card states
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  // Form errors
  const [errors, setErrors] = useState({});

  // Checkout status
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const { getAddresses } = AddressService();
  const { createOrder } = OrderService();

  // Load primary address on mount
  useEffect(() => {
    const fetchPrimaryAddress = async () => {
      try {
        setLoadingAddresses(true);
        const res = await getAddresses();
        if (res.status === "success" && res.data) {
          const defaultAddr = res.data.find(addr => addr.isDefault);
          setPrimaryAddress(defaultAddr || null);
        }
      } catch (err) {
        console.error("Failed to load primary address:", err);
      } finally {
        setLoadingAddresses(false);
      }
    };
    fetchPrimaryAddress();
  }, []);

  // Determine items to checkout
  const checkoutProducts = isDirectCheckout 
    ? [{ product: checkoutItem.product, quantity: directQuantity }]
    : cartItems.filter(item => item && item.product);

  // Price calculations
  let totalOriginalPrice = 0;
  let totalCurrentPrice = 0;
  let totalItems = 0;

  checkoutProducts.forEach(item => {
    const p = item.product;
    const qty = item.quantity;
    const originalPrice = p.originalPrice || p.price;
    const currentPrice = p.price;

    totalItems += qty;
    totalCurrentPrice += currentPrice * qty;
    totalOriginalPrice += originalPrice * qty;
  });

  const totalDiscount = totalOriginalPrice - totalCurrentPrice;
  const deliveryCharge = totalCurrentPrice > 1399 ? 0 : 99; // Free above Rs 1399
  const totalAmount = totalCurrentPrice + deliveryCharge;



  // Quantity control handlers
  const handleQuantityDecrease = (pId, currentQty) => {
    if (isDirectCheckout) {
      setDirectQuantity(prev => Math.max(1, prev - 1));
    } else {
      if (currentQty > 1) {
        updateQuantity(pId, currentQty - 1);
      } else {
        removeFromCart(pId);
      }
    }
  };

  const handleQuantityIncrease = (pId, currentQty) => {
    if (isDirectCheckout) {
      setDirectQuantity(prev => prev + 1);
    } else {
      updateQuantity(pId, currentQty + 1);
    }
  };

  // Card formatting helpers
  const handleCardNumberChange = (e) => {
    const value = e.target.value.replace(/\D/g, "");
    const formattedValue = value.replace(/(.{4})/g, "$1 ").trim();
    if (formattedValue.length <= 19) {
      setCardNumber(formattedValue);
      setErrors({ ...errors, cardNumber: "" });
    }
  };

  const handleExpiryChange = (e) => {
    const value = e.target.value.replace(/\D/g, "");
    let formattedValue = value;
    if (value.length > 2) {
      formattedValue = `${value.slice(0, 2)}/${value.slice(2, 4)}`;
    }
    if (formattedValue.length <= 5) {
      setCardExpiry(formattedValue);
      setErrors({ ...errors, cardExpiry: "" });
    }
  };

  const handleCvvChange = (e) => {
    const value = e.target.value.replace(/\D/g, "");
    if (value.length <= 3) {
      setCardCvv(value);
      setErrors({ ...errors, cardCvv: "" });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!primaryAddress) {
      newErrors.address = "Please set a default shipping address on the address page.";
    }

    if (paymentMethod === "card") {
      if (cardNumber.replace(/\s/g, "").length < 16) {
        newErrors.cardNumber = "Invalid Card Number (must be 16 digits)";
      }
      if (!cardName.trim()) {
        newErrors.cardName = "Cardholder Name is required";
      }
      if (cardExpiry.length < 5) {
        newErrors.cardExpiry = "Expiry Date is required (MM/YY)";
      }
      if (cardCvv.length < 3) {
        newErrors.cardCvv = "CVV is required (3 digits)";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePayNow = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsProcessing(true);

    try {
      const orderItems = checkoutProducts.map(item => ({
        product: item.product._id || item.product.id,
        quantity: item.quantity,
      }));

      const addressData = {
        fullName: primaryAddress.fullName,
        phone: primaryAddress.phone,
        street: primaryAddress.street,
        city: primaryAddress.city,
        state: primaryAddress.state,
        country: primaryAddress.country || "India",
        landmark: primaryAddress.landmark,
        pincode: primaryAddress.pincode,
      };

      await createOrder({
        orderItems,
        shippingAddress: addressData,
        paymentMethod,
      });

      setIsProcessing(false);
      setIsSuccess(true);

      // Clear cart on backend if checking out full cart
      if (!isDirectCheckout) {
        try {
          await clearCart();
        } catch (err) {
          console.error("Failed to clear cart:", err);
        }
      }

      // Redirect home after 3 seconds
      setTimeout(() => {
        navigate("/");
      }, 3000);
    } catch (err) {
      console.error("Failed to place order:", err);
      setIsProcessing(false);
      toast.error(err.response?.data?.message || "Failed to place order. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] py-8 px-4 sm:px-6 md:px-8 relative font-sans text-gray-900">
      
      {/* Checkout Success Overlay */}
      {isSuccess && (
        <div className="fixed inset-0 bg-[#00354B]/95 z-[200] flex flex-col items-center justify-center text-white px-4 transition-all duration-500">
          <div className="flex flex-col items-center max-w-md text-center">
            <CheckCircle className="text-emerald-400 w-20 h-20 stroke-[1.5] mb-6 animate-bounce" />
            <h2 className="text-2xl font-bold tracking-tight mb-3 font-sans">Order Placed Successfully!</h2>
            <p className="text-gray-300 text-sm mb-8 leading-relaxed">
              Thank you for shopping with Fragranzia. Your order has been registered, and a confirmation email will be sent shortly.
            </p>
            <div className="flex flex-col items-center gap-2">
              <span className="text-xs font-semibold text-gray-400">Redirecting to Home Page</span>
              <div className="w-10 h-1 bg-emerald-500 rounded-full animate-pulse" />
            </div>
          </div>
        </div>
      )}

      {/* Checkout Processing Overlay */}
      {isProcessing && (
        <div className="fixed inset-0 bg-black/60 z-[200] flex flex-col items-center justify-center text-white">
          <div className="bg-[#00354B] p-8 rounded-xl shadow-2xl flex flex-col items-center max-w-sm text-center border border-gray-700">
            <div className="w-12 h-12 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin mb-4" />
            <h3 className="text-lg font-bold mb-2">Processing Secure Payment</h3>
            <p className="text-gray-300 text-xs">Please do not refresh the page or click back button.</p>
          </div>
        </div>
      )}

      <div className="max-w-[1250px] mx-auto">
        
        {/* Navigation Breadcrumb */}
        <div className="text-[13px] text-gray-500 font-medium mb-6">
          <Link to="/" className="hover:underline">Home</Link>
          <span className="mx-2">&gt;</span>
          <Link to="/products" className="hover:underline">Products</Link>
          <span className="mx-2">&gt;</span>
          <span className="text-gray-800 font-bold">Payment</span>
        </div>

        {checkoutProducts.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200 shadow-sm">
            <AlertCircle className="mx-auto text-gray-400 mb-4" size={48} />
            <h2 className="text-xl font-bold text-gray-800 mb-2">No Items Selected For Checkout</h2>
            <p className="text-gray-500 text-sm mb-6 font-medium">Your cart is empty and no checkout parameters were specified.</p>
            <Link to="/products" className="bg-[#00354B] hover:bg-[#002434] text-white px-8 py-3 rounded font-bold text-sm transition-colors">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Product Info & Shipping Address (8 cols) */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              
              {/* Product Cards */}
              {checkoutProducts.map((item, idx) => {
                const p = item.product;
                const originalPrice = p.originalPrice || p.price;
                const currentPrice = p.price;
                const discount = originalPrice ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100) : 0;

                return (
                  <div key={p.id || idx} className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col sm:flex-row gap-6 shadow-sm">
                    {/* Left: Product Image */}
                    <div className="w-[120px] h-[120px] bg-white rounded-lg p-2 flex items-center justify-center flex-shrink-0 mx-auto sm:mx-0">
                      <img src={p.img || p.image} alt={p.name} className="max-h-full max-w-full object-contain" />
                    </div>

                    {/* Right: Product Details */}
                    <div className="flex-grow flex flex-col justify-between text-center sm:text-left">
                      <div>
                        <h2 className="text-lg font-bold text-black leading-snug mb-1">
                          {p.name || p.title}
                        </h2>
                        
                        <div className="flex items-center justify-center sm:justify-start gap-2 text-xs font-semibold text-gray-500 mb-2">
                          <span>{p.categoryName || p.category || "Perfume"}</span>
                          <span className="text-emerald-600">4.5 ★</span>
                        </div>

                        {/* Quantity Selector inside Product Card */}
                        <div className="flex items-center border border-gray-300 rounded px-4 py-1 gap-6 w-max my-3 mx-auto sm:mx-0">
                          <button 
                            type="button"
                            onClick={() => handleQuantityDecrease(p.id, item.quantity)}
                            className="text-gray-400 font-extrabold text-[18px] hover:text-[#00354B] pb-0.5 cursor-pointer"
                          >-</button>
                          <span className="text-black font-bold text-[14px] w-4 text-center select-none">{item.quantity}</span>
                          <button 
                            type="button"
                            onClick={() => handleQuantityIncrease(p.id, item.quantity)}
                            className="text-gray-400 font-bold text-[18px] hover:text-[#00354B] pb-0.5 cursor-pointer"
                          >+</button>
                        </div>
                      </div>

                      {/* Prices and Delivery Info */}
                      <div>
                        <div className="flex items-baseline justify-center sm:justify-start gap-2.5 mb-2">
                          <span className="font-extrabold text-xl text-black">Rs {currentPrice}</span>
                          {originalPrice > currentPrice && (
                            <>
                              <span className="text-sm text-gray-400 line-through">Rs {originalPrice}</span>
                              <span className="text-sm text-green-600 font-bold">{discount}% off</span>
                            </>
                          )}
                        </div>
                        <p className="text-[11px] text-gray-500 font-medium">
                          Delivered by August 29, Free delivery 🚚
                        </p>
                        <p className="text-[11px] text-green-600 font-bold mt-0.5">
                          7 day return policy
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Shipping Address (Primary/Default Address Only) */}
              <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-100">
                  <h3 className="text-base font-extrabold text-black tracking-tight">Shipping Address</h3>
                  <button
                    type="button"
                    onClick={() => navigate("/address")}
                    className="text-xs font-bold text-[#007baf] hover:underline cursor-pointer"
                  >
                    Manage Addresses
                  </button>
                </div>

                {loadingAddresses ? (
                  <div className="py-4 text-center text-xs font-semibold text-gray-500">Loading address...</div>
                ) : !primaryAddress ? (
                  <div className="py-8 border border-dashed border-gray-200 rounded-lg text-center bg-gray-50/50">
                    <p className="text-gray-500 text-xs font-medium mb-3">No default address selected.</p>
                    <button 
                      onClick={() => navigate("/address")}
                      className="bg-[#00354B] hover:bg-[#002434] text-white px-4 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                    >
                      Set Primary Address
                    </button>
                  </div>
                ) : (
                  <div className="border-2 border-[#00354B] rounded-lg p-5 bg-white text-[13px] relative shadow-sm">
                    {primaryAddress.addressType && (
                      <span className="inline-block px-2.5 py-0.5 bg-gray-100 text-gray-600 text-[10px] font-bold rounded-full uppercase tracking-wider mb-2.5">
                        {primaryAddress.addressType}
                      </span>
                    )}
                    <h4 className="font-bold text-black">{primaryAddress.fullName}</h4>
                    <p className="text-gray-600 leading-relaxed pr-6 mt-1">
                      {primaryAddress.street}
                      {primaryAddress.landmark && `, ${primaryAddress.landmark}`}
                      <br />
                      {primaryAddress.city}, {primaryAddress.state} - {primaryAddress.pincode}
                    </p>
                    <p className="text-gray-600 mt-2 font-medium">{primaryAddress.phone}</p>
                  </div>
                )}
                {errors.address && (
                  <p className="text-red-500 text-xs font-semibold mt-2.5 flex items-center gap-1">
                    <AlertCircle size={13} /> {errors.address}
                  </p>
                )}
              </div>
            </div>

            {/* Right Column: Price Details & Payments (4 cols) */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              
              {/* Price Details Card */}
              <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm flex flex-col">
                <h3 className="text-base font-extrabold text-black mb-5 tracking-tight border-b border-gray-100 pb-3">
                  Price Details
                </h3>

                <div className="flex justify-between items-center mb-3 text-xs">
                  <p className="text-gray-500 font-semibold">Price ({totalItems} item{totalItems > 1 ? "s" : ""})</p>
                  <div className="flex items-center gap-1.5 font-bold">
                    <p className="text-black">Rs {totalCurrentPrice.toFixed(0)}</p>
                    {totalOriginalPrice > totalCurrentPrice && (
                      <p className="text-gray-400 line-through text-[11px] font-medium">Rs {totalOriginalPrice.toFixed(0)}</p>
                    )}
                  </div>
                </div>

                <div className="flex justify-between items-center mb-3 text-xs">
                  <p className="text-gray-500 font-semibold">Discount</p>
                  <p className="font-bold text-[#00354B]">-Rs {totalDiscount.toFixed(0)}</p>
                </div>

                <div className="flex justify-between items-center mb-4 text-xs">
                  <p className="text-gray-500 font-semibold">Delivery Charge</p>
                  <p className="font-bold text-green-600">
                    {deliveryCharge === 0 ? "Free Delivery" : `Rs ${deliveryCharge}`}
                  </p>
                </div>

                <div className="border-t border-gray-100 my-3" />

                <div className="flex justify-between items-baseline mb-2">
                  <h4 className="text-sm font-extrabold text-black">Total Amount</h4>
                  <h4 className="text-lg font-extrabold text-black">Rs {totalAmount.toFixed(0)}</h4>
                </div>
              </div>

              {/* Payment Methods Card */}
              <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm flex flex-col">
                <h3 className="text-base font-extrabold text-black mb-5 tracking-tight border-b border-gray-100 pb-3">
                  Payment Methods
                </h3>

                <div className="flex flex-col gap-3 mb-6">
                  
                  {/* Google Pay */}
                  <label className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-all ${
                    paymentMethod === "gpay" ? "border-[#00354B] bg-[#00354B]/5" : "border-gray-200 hover:bg-gray-50"
                  }`}>
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-[9px] font-black rounded flex items-center justify-center tracking-tight shadow-sm">GPay</span>
                      <span className="text-xs font-bold text-black">Google Pay</span>
                    </div>
                    <input 
                      type="radio" 
                      name="paymentMethod" 
                      value="gpay"
                      checked={paymentMethod === "gpay"}
                      onChange={() => setPaymentMethod("gpay")}
                      className="text-[#00354B] focus:ring-[#00354B] cursor-pointer w-4 h-4"
                    />
                  </label>

                  {/* COD */}
                  <label className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-all ${
                    paymentMethod === "cod" ? "border-[#00354B] bg-[#00354B]/5" : "border-gray-200 hover:bg-gray-50"
                  }`}>
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-5 bg-emerald-600 text-white text-[8px] font-bold rounded flex items-center justify-center shadow-sm">COD</span>
                      <span className="text-xs font-bold text-black">Cash on delivery (cash/UPI)</span>
                    </div>
                    <input 
                      type="radio" 
                      name="paymentMethod" 
                      value="cod"
                      checked={paymentMethod === "cod"}
                      onChange={() => setPaymentMethod("cod")}
                      className="text-[#00354B] focus:ring-[#00354B] cursor-pointer w-4 h-4"
                    />
                  </label>

                  {/* Paytm / PhonePe */}
                  <label className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-all ${
                    paymentMethod === "paytm" ? "border-[#00354B] bg-[#00354B]/5" : "border-gray-200 hover:bg-gray-50"
                  }`}>
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-5 bg-sky-500 text-white text-[8px] font-bold rounded flex items-center justify-center shadow-sm">UPI</span>
                      <span className="text-xs font-bold text-black">Paytm/Phone Pay/Amazon Pay etc</span>
                    </div>
                    <input 
                      type="radio" 
                      name="paymentMethod" 
                      value="paytm"
                      checked={paymentMethod === "paytm"}
                      onChange={() => setPaymentMethod("paytm")}
                      className="text-[#00354B] focus:ring-[#00354B] cursor-pointer w-4 h-4"
                    />
                  </label>

                  {/* Credit Card */}
                  <label className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-all ${
                    paymentMethod === "card" ? "border-[#00354B] bg-[#00354B]/5" : "border-gray-200 hover:bg-gray-50"
                  }`}>
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-5 bg-purple-600 text-white text-[8px] font-bold rounded flex items-center justify-center shadow-sm">CARD</span>
                      <span className="text-xs font-bold text-black">Credit/Debit card</span>
                    </div>
                    <input 
                      type="radio" 
                      name="paymentMethod" 
                      value="card"
                      checked={paymentMethod === "card"}
                      onChange={() => setPaymentMethod("card")}
                      className="text-[#00354B] focus:ring-[#00354B] cursor-pointer w-4 h-4"
                    />
                  </label>

                  {/* Card details panel when credit card is selected */}
                  {paymentMethod === "card" && (
                    <div className="flex flex-col gap-3 border border-gray-200 bg-gray-50 p-4 rounded-lg mt-1 text-xs">
                      <div className="flex flex-col gap-1">
                        <label className="font-bold text-gray-500 uppercase text-[9px]">Cardholder Name</label>
                        <input 
                          type="text" 
                          placeholder="John Doe"
                          value={cardName}
                          onChange={(e) => {
                            setCardName(e.target.value);
                            setErrors({ ...errors, cardName: "" });
                          }}
                          className="border border-gray-300 rounded p-2 outline-none bg-white text-gray-800"
                        />
                        {errors.cardName && <span className="text-red-500 text-[10px] font-semibold">{errors.cardName}</span>}
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="font-bold text-gray-500 uppercase text-[9px]">Card Number</label>
                        <input 
                          type="text" 
                          placeholder="0000 0000 0000 0000"
                          value={cardNumber}
                          onChange={handleCardNumberChange}
                          className="border border-gray-300 rounded p-2 outline-none bg-white text-gray-800"
                        />
                        {errors.cardNumber && <span className="text-red-500 text-[10px] font-semibold">{errors.cardNumber}</span>}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                          <label className="font-bold text-gray-500 uppercase text-[9px]">Expiry Date</label>
                          <input 
                            type="text" 
                            placeholder="MM/YY"
                            value={cardExpiry}
                            onChange={handleExpiryChange}
                            className="border border-gray-300 rounded p-2 outline-none bg-white text-gray-800"
                          />
                          {errors.cardExpiry && <span className="text-red-500 text-[10px] font-semibold">{errors.cardExpiry}</span>}
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="font-bold text-gray-500 uppercase text-[9px]">CVV</label>
                          <input 
                            type="password" 
                            placeholder="***"
                            value={cardCvv}
                            onChange={handleCvvChange}
                            className="border border-gray-300 rounded p-2 outline-none bg-white text-gray-800"
                          />
                          {errors.cardCvv && <span className="text-red-500 text-[10px] font-semibold">{errors.cardCvv}</span>}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Net Banking */}
                  <label className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-all ${
                    paymentMethod === "netbanking" ? "border-[#00354B] bg-[#00354B]/5" : "border-gray-200 hover:bg-gray-50"
                  }`}>
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-5 bg-orange-500 text-white text-[8px] font-bold rounded flex items-center justify-center shadow-sm">BANK</span>
                      <span className="text-xs font-bold text-black">Net Banking</span>
                    </div>
                    <input 
                      type="radio" 
                      name="paymentMethod" 
                      value="netbanking"
                      checked={paymentMethod === "netbanking"}
                      onChange={() => setPaymentMethod("netbanking")}
                      className="text-[#00354B] focus:ring-[#00354B] cursor-pointer w-4 h-4"
                    />
                  </label>

                </div>

                <button
                  type="submit"
                  onClick={handlePayNow}
                  className="w-full bg-[#00354B] hover:bg-[#002434] text-white py-3 rounded-lg text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  Pay Now
                </button>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentPage;
