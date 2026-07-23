import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { WishlistContext } from '../../context/wishlist/WishlistContext';
import { CartContext } from '../../context/cart/CartContext';

const WishlistPage = () => {
  
  const wishlistContext = useContext(WishlistContext) || {};
  const { wishlistItems = [], removeFromWishlist = () => console.warn("Wishlist context missing") } = wishlistContext;

  const cartContext = useContext(CartContext) || {};
  const { addToCart = () => console.warn("Cart context missing") } = cartContext;

  const moveToCart = (product) => {
    addToCart(product);
    removeFromWishlist(product.id);
  };

  return (
    <div >

      <main className="flex-grow w-full max-w-[1300px] mx-auto px-6 py-6 pb-20 mt-5 pt-8">
        <h1 className="text-[40px] font-bold text-black leading-tight tracking-tight mb-2">Wishlist</h1>
        <div className="text-[14px] text-gray-500 font-medium mb-10">
          <Link to="/" className="hover:text-gray-800 transition-colors">Home</Link> &gt;{' '}
          <span className="text-gray-800">Wishlist</span>
        </div>

        {wishlistItems.length === 0 ? (
          <div className="flex flex-col justify-center items-center h-64 gap-4">
            <h2 className="text-2xl font-bold text-gray-800">Your wishlist is empty!</h2>
            <Link to="/products" className="bg-[#043343] text-white px-8 py-3 rounded text-[16px] font-semibold hover:bg-[#03222d] transition-colors">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-14 items-start">
            
            {/* Left Side: Wishlist Items List */}
            <div className="flex-grow flex flex-col gap-6 w-full lg:w-2/3">
              {wishlistItems.map((item) => {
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
                      
                      {/* Prices */}
                      <div className="flex items-end gap-3 mb-6 mt-4">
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
                          onClick={() => removeFromWishlist(p.id)}
                          className="w-[110px] py-2 border border-red-500 rounded text-red-500 text-[15px] font-medium hover:bg-red-50 transition-colors"
                        >
                          Delete
                        </button>
                        <button 
                          onClick={() => moveToCart(p)}
                          className="w-[150px] py-2 bg-[#043343] text-white rounded text-[15px] font-medium hover:bg-[#03222d] transition-colors"
                        >
                          Move to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Side Empty for Wishlist unless you need it. Let's keep it minimal or hide the totals. */}
          </div>
        )}
      </main>

    </div>
  );
};

export default WishlistPage;
