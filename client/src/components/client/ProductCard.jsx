import React, { useContext } from "react";
import { CartContext } from "../../context/cart/CartContext";
import { WishlistContext } from "../../context/wishlist/WishlistContext";
import { Link, useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const token = localStorage.getItem("accessToken");

  // Gracefully fallback so it doesn't crash if imported wrong initially
  const context = useContext(CartContext) || {};
  const { addToCart = () => console.warn("CartContext missing!") } = context;

  const wishlistContext = useContext(WishlistContext) || {};
  const { wishlistItems = [], toggleWishlist = () => console.warn("WishlistContext missing!") } = wishlistContext;

  const isWishlisted = wishlistItems.some(item => item.product.id === product.id);

  return (
    <div className="w-full h-full flex flex-col justify-between group">
      
      {/* Clickable Image -> navigates to your Single Page (e.g., /product/1) */}
      <div
        className="w-full p-6 shadow-lg border border-gray-200 rounded-tr-[70px] rounded-bl-[70px] sm:rounded-tr-[100px] sm:rounded-bl-[100px] overflow-hidden transition-all duration-500 hover:rounded-br-[100px] hover:rounded-tl-[100px] hover:rounded-tr-none hover:rounded-bl-none bg-white block relative"
      >
        <button 
          onClick={(e) => {
            e.preventDefault();
            if (!token) {
              navigate("/signin");
              return;
            }
            toggleWishlist(product);
          }}
          className="absolute top-10 right-6 z-20 transition-colors bg-white hover:bg-gray-50 rounded-full p-2 shadow-md border border-gray-100 flex items-center justify-center"
        >
          <Heart size={20} className={`transition-colors ${isWishlisted ? "fill-red-500 text-red-500" : "fill-transparent text-gray-400 hover:text-red-500"}`} />
        </button>

        <Link to={`/product/${product.id}`} className="relative w-full aspect-square flex items-center justify-center p-2 sm:p-5">
          <img
            src={product.img}
            alt={product.name}
            className="w-full h-full object-contain drop-shadow-md scale-110 transition-transform duration-500 group-hover:scale-125"
          />
        </Link>
      </div>

      <div className="pt-4 flex items-start justify-center flex-col flex-grow">
        <Link to={`/product/${product.id}`} className="text-xs sm:text-sm text-gray-800 font-medium leading-snug line-clamp-2 min-h-[36px] hover:underline">
          {product.name}
        </Link>
        
        <div className="flex items-center justify-start gap-2 mt-2">
          <span className="font-bold text-gray-900 text-sm sm:text-base">
            RS {product.price}
          </span>
          {product.originalPrice && (
            <span className="text-gray-400 text-xs line-through">
              RS {product.originalPrice}
            </span>
          )}
        </div>
        
        {/* ADD TO CART BUTTON */}
        <button 
          onClick={(e) => {
            e.preventDefault(); // Stop from refreshing page
            if (!token) {
              navigate("/signin");
              return;
            }
            addToCart(product); // ADD PRODUCT TO THE CART!
          }}
          className="w-full mt-4 bg-[#00354B] hover:bg-[#00344be5] text-white text-xs sm:text-sm py-2 rounded-lg transition-colors "
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
