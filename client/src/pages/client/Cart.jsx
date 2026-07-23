import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
// Warning: Make sure you have created CartContext.js in your context folder!
import { CartContext } from '../../context/cart/CartContext';
import { toast } from 'react-hot-toast';

const CartPage = () => {
  const navigate = useNavigate();
  // We provide a fallback context object here to avoid destructuring errors if the provider isn't ready
  const context = useContext(CartContext) || {};
  const { cartItems = [], updateQuantity = () => {}, removeFromCart = () => {} } = context;
  // Filter out invalid items where item or item.product is null/undefined to prevent runtime crashes
  const validCartItems = cartItems.filter(item => item && item.product);

  // Derived calculations
  let totalItems = 0;
  let totalOriginalPrice = 0;
  let totalCurrentPrice = 0;

  validCartItems.forEach(item => {
    const p = item.product;
    const qty = item.quantity;
    totalItems += qty;
    
    // Since products are already mapped when added to the cart,
    // we can use their pre-computed prices directly!
    const originalPrice = p.originalPrice || p.price;
    const currentPrice = p.price;
    
    totalCurrentPrice += currentPrice * qty;
    totalOriginalPrice += originalPrice * qty;
  });

  const totalDiscount = totalOriginalPrice - totalCurrentPrice;

  return (
    <div >

      <main className="flex-grow w-full max-w-[1300px] mx-auto px-6 py-6 pb-20 mt-5 pt-8">
        <h1 className="text-[40px] font-bold text-black leading-tight tracking-tight mb-2">Cart</h1>
        <div className="text-[14px] text-gray-500 font-medium mb-10">
          <Link to="/" className="hover:text-gray-800 transition-colors">Home</Link> &gt;{' '}
          <span className="text-gray-800">Cart</span>
        </div>

        {validCartItems.length === 0 ? (
          <div className="flex flex-col justify-center items-center h-64 gap-4">
            <h2 className="text-2xl font-bold text-gray-800">Your cart is empty!</h2>
            <Link to="/products" className="bg-[#043343] text-white px-8 py-3 rounded text-[16px] font-semibold hover:bg-[#03222d] transition-colors">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-14 items-start">
            
            {/* Left Side: Cart Items List */}
            <div className="flex-grow flex flex-col gap-6 w-full lg:w-2/3">
              {validCartItems.map((item) => {
                const p = item.product;
                const originalPrice = p.originalPrice || p.price;
                const currentPrice = p.price;

                return (
                  <div key={p.id} className="border border-gray-200 rounded-lg p-6 bg-white flex flex-col sm:flex-row gap-8 shadow-sm">
                    {/* Item Image */}
                    <div className="w-[100px] h-[100px] sm:w-[140px] sm:h-[140px] flex-shrink-0 flex items-center justify-center p-2">
                       <img src={p.img} alt={p.name} className="w-full h-full object-contain" />
                    </div>

                    {/* Item Details */}
                    <div className="flex flex-col justify-center flex-grow">
                      <h2 className="text-[20px] font-bold text-black leading-snug mb-4">
                        {p.name}
                      </h2>
                      
                      {/* Controls */}
                      {p.quantity <= 0 ? (
                        <div className="text-red-500 font-bold text-xs uppercase tracking-wider mb-6">
                          Out of Stock
                        </div>
                      ) : (
                        <div className="flex flex-col gap-1.5 mb-6">
                          <div className="flex items-center border-[2px] border-black rounded px-4 py-1.5 gap-6 w-max">
                            <button 
                              onClick={() => item.quantity > 1 ? updateQuantity(p.id, item.quantity - 1) : removeFromCart(p.id)}
                              className="text-black font-extrabold text-[20px] hover:text-[#043343] pb-0.5 cursor-pointer"
                            >-</button>
                            <span className="text-black font-bold text-[16px] w-4 text-center">{item.quantity}</span>
                            <button 
                              onClick={() => item.quantity < p.quantity ? updateQuantity(p.id, item.quantity + 1) : toast.error(`Only ${p.quantity} items available in stock.`)}
                              className="text-black font-bold text-[20px] hover:text-[#043343] pb-0.5 cursor-pointer"
                            >+</button>
                          </div>
                          {p.quantity < item.quantity && (
                            <span className="text-[11px] text-red-500 font-semibold">
                              Only {p.quantity} items available in stock.
                            </span>
                          )}
                        </div>
                      )}

                      {/* Prices */}
                      <div className="flex items-end gap-3 mb-6">
                        <span className="font-bold text-[22px] text-black leading-none">Rs {currentPrice.toFixed(0)}</span>
                        {p.discountPercentage > 0 && (
                          <>
                            <span className="text-[16px] text-gray-400 font-medium line-through leading-none mb-0.5">
                              Rs {originalPrice.toFixed(0)}
                            </span>
                            <span className="text-[16px] text-green-600 font-bold leading-none mb-0.5">
                              {Math.round(p.discountPercentage)}% off
                            </span>
                          </>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap gap-4 mt-auto">
                        <button 
                          onClick={() => removeFromCart(p.id)}
                          className="w-[110px] py-2 border border-red-500 rounded text-red-500 text-[15px] font-medium hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          Delete
                        </button>
                        <button className="w-[110px] py-2 border border-black rounded text-black text-[15px] font-medium hover:bg-gray-50 transition-colors cursor-pointer">
                          Share
                        </button>
                        <button 
                          onClick={() => {
                            if (p.quantity <= 0) {
                              toast.error("This product is out of stock.");
                              return;
                            }
                            navigate("/payment", { state: { checkoutItem: { product: p, quantity: item.quantity } } });
                          }}
                          disabled={p.quantity <= 0}
                          className={`w-[110px] py-2 rounded text-[15px] font-medium transition-colors cursor-pointer ${
                            p.quantity <= 0 
                              ? "bg-gray-300 text-gray-500 cursor-not-allowed border border-gray-300" 
                              : "bg-[#043343] text-white hover:bg-[#03222d]"
                          }`}
                        >
                          Buy
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Side: Check Out Card */}
            <div className="w-full lg:w-[380px] flex-shrink-0 flex flex-col gap-4">
              <div className="border border-gray-200 rounded-lg p-7 bg-white shadow-sm flex flex-col">
                <h3 className="text-[20px] font-bold text-black mb-6">Check Out</h3>
                
                <div className="flex justify-between items-center mb-4">
                   <p className="text-[15px] text-gray-700 font-medium">Price ({totalItems} item{totalItems !== 1 ? 's' : ''})</p>
                   <p className="text-[15px] font-bold text-black">Rs {totalOriginalPrice.toFixed(0)}</p>
                </div>
                
                <div className="flex justify-between items-center mb-4">
                   <p className="text-[15px] text-gray-700 font-medium">Discount</p>
                   <p className="text-[15px] font-bold text-green-600">-Rs {totalDiscount.toFixed(0)}</p>
                </div>

                <div className="flex justify-between items-center mb-6">
                   <p className="text-[15px] text-gray-700 font-medium">Delivery Charge</p>
                   <p className="text-[15px] font-bold text-green-600">Free</p>
                </div>

                <div className="border-t border-gray-200 mb-6 w-[110%] -ml-[5%]"></div>
                
                <div className="flex justify-between items-center">
                   <h4 className="text-[18px] font-bold text-black">Total Amount</h4>
                   <h4 className="text-[18px] font-bold text-black">Rs {totalCurrentPrice.toFixed(0)}</h4>
                </div>
              </div>

              <button 
                onClick={() => {
                  const hasOutOfStock = validCartItems.some(item => item.product.quantity <= 0);
                  if (hasOutOfStock) {
                    toast.error("Please remove out of stock items from your cart before proceeding.");
                    return;
                  }
                  navigate('/payment');
                }}
                className="w-full bg-[#043343] text-white py-[14px] rounded text-[16px] font-bold hover:bg-[#03222d] shadow-md transition-all cursor-pointer"
              >
                Proceed to Buy
              </button>

              <p className="text-center text-[13px] text-gray-500 mt-2 px-4 leading-tight">
                Safe and Secure Payments. Easy returns. 100% Authentic products.
              </p>
            </div>

          </div>
        )}
      </main>

    </div>
  );
};

export default CartPage;
