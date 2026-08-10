
import React, { useState, useContext } from "react";
import {
  FaSearch,
  FaShoppingCart,
  FaUserAlt,
  FaBars,
  FaTimes,
  FaHeart,
} from "react-icons/fa";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CartContext } from "../../context/cart/CartContext";
import { WishlistContext } from "../../context/wishlist/WishlistContext";

const NavBar = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const currentSearch = searchParams.get("search") || "";
  const [searchVal, setSearchVal] = useState(currentSearch);

  React.useEffect(() => {
    setSearchVal(currentSearch);
  }, [currentSearch]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setOpen(false);
    if (searchVal.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchVal.trim())}`);
    } else {
      navigate("/products");
    }
  };

  const cartContext = useContext(CartContext) || {};
  const { cartItems = [] } = cartContext;
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  const wishlistContext = useContext(WishlistContext) || {};
  const { wishlistItems = [] } = wishlistContext;
  const wishlistCount = wishlistItems.length;

  return (
    <nav className="bg-white shadow-md px-4 sm:px-6 py-4 md:py-6 flex justify-between items-center sticky top-0 z-[100]">

      {/* Logo */}
      <h2 className="text-[#00354B] font-bold text-2xl">Fragranzia</h2>

      {/* Desktop Menu */}
      <ul className="hidden md:flex gap-8 text-lg">
        <li>
          <Link to="/" className="hover:text-blue-500">Home</Link>
        </li>
        <li>
          <Link to="/products" className="hover:text-blue-500">Products</Link>
        </li>
        <li>
          <Link to="/about" className="hover:text-blue-500">About</Link>
        </li>
      </ul>

      {/* Desktop Right Icons */}
      <div className="hidden md:flex items-center gap-4">

        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative">
          <button type="submit" className="absolute left-3 top-2.5 text-gray-500 hover:text-black focus:outline-none">
            <FaSearch />
          </button>
          <input
            type="text"
            placeholder="Search"
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            className="border rounded-full pl-9 pr-3 py-1 outline-none"
          />
        </form>

        {/* Icons with routing */}
        <Link to="/wishlist" className="relative p-2.5 bg-white shadow-sm border border-gray-50 rounded-full text-gray-600 hover:text-[#00354B] hover:shadow-md transition-all">
          <FaHeart />
          {wishlistCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-[#00354B] text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
              {wishlistCount}
            </span>
          )}
        </Link>
        <Link to="/cart" className="relative p-2.5 bg-white shadow-sm border border-gray-50 rounded-full text-gray-600 hover:text-[#00354B] hover:shadow-md transition-all">
          <FaShoppingCart />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-[#00354B] text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
              {cartCount}
            </span>
          )}
        </Link>

        <Link to="/profile" className="p-2.5 bg-white shadow-sm border border-gray-50 rounded-full text-gray-600 hover:text-[#00354B] hover:shadow-md transition-all">
          <FaUserAlt />
        </Link>
      </div>

      {/* Hamburger Button */}
      <button 
        className="md:hidden text-2xl text-gray-800 p-2 -mr-2 hover:bg-gray-100 rounded-lg transition-colors focus:outline-none"
        onClick={() => setOpen(!open)}
        aria-label="Toggle menu"
      >
        {open ? <FaTimes /> : <FaBars />}
      </button>

      {/* Mobile Menu */}
      {open && (
        <div className="absolute top-full left-0 w-full bg-white shadow-xl border-t border-gray-100 flex flex-col gap-4 p-5 md:hidden z-50">

          <Link to="/" onClick={() => setOpen(false)}>Home</Link>
          <Link to="/products" onClick={() => setOpen(false)}>Products</Link>
          <Link to="/about" onClick={() => setOpen(false)}>About</Link>

          {/* Search */}
          <form onSubmit={handleSearchSubmit} className="relative">
            <button type="submit" className="absolute left-3 top-2.5 text-gray-500 hover:text-black focus:outline-none">
              <FaSearch />
            </button>
            <input
              type="text"
              placeholder="Search"
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              className="border rounded-full pl-9 pr-3 py-1 w-full outline-none"
            />
          </form>

          <div className="flex justify-center gap-6 mt-2">

            <Link
              to="/wishlist"
              onClick={() => setOpen(false)}
              className="relative p-2.5 bg-white shadow-sm border border-gray-50 rounded-full text-gray-600 hover:text-[#00354B] hover:shadow-md transition-all"
            >
              <FaHeart />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#00354B] text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              onClick={() => setOpen(false)}
              className="relative p-2.5 bg-white shadow-sm border border-gray-50 rounded-full text-gray-600 hover:text-[#00354B] hover:shadow-md transition-all"
            >
              <FaShoppingCart />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#00354B] text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                  {cartCount}
                </span>
              )}
            </Link>

            <Link
              to="/profile"
              onClick={() => setOpen(false)}
              className="p-2.5 bg-white shadow-sm border border-gray-50 rounded-full text-gray-600 hover:text-[#00354B] hover:shadow-md transition-all"
            >
              <FaUserAlt />
            </Link>

          </div>
        </div>
      )}
    </nav>
  );
};

export default NavBar;

