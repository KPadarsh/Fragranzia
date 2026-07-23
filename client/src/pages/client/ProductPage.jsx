import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import HeroBanner from "../../components/client/HeroBanner";
import ProductCard from "../../components/client/ProductCard";
import { SlidersHorizontal, X } from "lucide-react";
import UserService from "../../../service/UserService";
import { formatProduct } from "../../utils/productFormatter";


const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [sortBy, setSortBy] = useState("Relevance");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 80) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const [searchParams] = useSearchParams();
  const searchVal = searchParams.get("search") || "";

  // Filters State
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [priceRange, setPriceRange] = useState({ min: "", max: "" });
  const [inStockOnly, setInStockOnly] = useState(false);
  const [selectedTags, setSelectedTags] = useState([]);

  const { getProducts, getCategories } = UserService();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const resData = await getProducts();

        if (resData.status === "success") {
          const formatted = resData.data.map(p => formatProduct(p));
          setProducts(formatted);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    };

    const fetchCategories = async () => {
      try {
        const resData = await getCategories();
        setCategories(resData);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    fetchProducts();
    fetchCategories();
  }, []);

  // Extract all unique tags dynamically
  const allTags = [...new Set(products.flatMap(p => p.tags || []))];

  const handleCategoryToggle = (categoryName) => {
    setSelectedCategories(prev =>
      prev.includes(categoryName)
        ? prev.filter(c => c !== categoryName)
        : [...prev, categoryName]
    );
  };

  const handleTagToggle = (tag) => {
    setSelectedTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const handleClearFilters = () => {
    setSelectedCategories([]);
    setPriceRange({ min: "", max: "" });
    setInStockOnly(false);
    setSelectedTags([]);
    setSortBy("Relevance");
  };

  // Filter Logic
  const filteredProducts = products.filter(product => {
    // Search query filter
    if (searchVal && !product.name.toLowerCase().includes(searchVal.toLowerCase()) && 
        !product.category.toLowerCase().includes(searchVal.toLowerCase()) &&
        !(product.description && product.description.toLowerCase().includes(searchVal.toLowerCase()))) {
      return false;
    }

    // Category filter
    if (selectedCategories.length > 0 && !selectedCategories.includes(product.category)) {
      return false;
    }

    // Price filter
    const price = product.price;
    if (priceRange.min !== "" && price < Number(priceRange.min)) {
      return false;
    }
    if (priceRange.max !== "" && price > Number(priceRange.max)) {
      return false;
    }

    // In Stock filter
    if (inStockOnly && product.quantity <= 0) {
      return false;
    }

    // Tags filter
    if (selectedTags.length > 0 && !selectedTags.every(tag => product.tags?.includes(tag))) {
      return false;
    }

    return true;
  });

  // Sort Logic
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "Newest First") {
      return new Date(b.createdAt) - new Date(a.createdAt);
    }
    if (sortBy === "Price--Low to High") {
      return a.price - b.price;
    }
    if (sortBy === "Price--High to Low") {
      return b.price - a.price;
    }
    if (sortBy === "Popularity") {
      return (b.discountPercentage || 0) - (a.discountPercentage || 0);
    }
    return 0; // Relevance
  });

  return (
    <div className="min-h-screen bg-white relative">
      <HeroBanner />

      <div className="max-w-screen-xl mx-auto px-6 sm:px-10 mt-5">
        {/* Header Section */}
        <div className={`sticky top-[64px] md:top-[88px] z-40 transition-all duration-300 ease-in-out flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b ${
          isScrolled 
            ? "bg-white/90 backdrop-blur-md shadow-md py-3 px-6 rounded-2xl border-gray-200/40 my-3 mx-2 md:mx-0" 
            : "bg-white py-4 mb-8 border-gray-200"
        }`}>
          <div className="transition-all duration-300">
            <div className={`transition-all duration-300 ease-in-out text-xs sm:text-sm text-gray-500 ${
              isScrolled ? "max-h-0 opacity-0 mb-0 overflow-hidden" : "max-h-10 opacity-100 mb-1"
            }`}>
               Home &gt; Products
            </div>
            <h1 className={`transition-all duration-300 ease-in-out font-bold text-gray-900 ${
              isScrolled ? "text-lg md:text-xl" : "text-3xl sm:text-4xl"
            }`}>
              {searchVal ? `Search Results for "${searchVal}"` : "All Products"}
            </h1>
          </div>
          
          <div className="flex items-center gap-4 mt-4 md:mt-0">
            <div className="hidden sm:flex items-center gap-3 text-sm text-gray-600 font-medium">
              <span>Sort By:</span>
              {["Relevance", "Newest First", "Popularity", "Price--Low to High", "Price--High to Low"].map((option) => {
                const isActive = sortBy === option;
                return (
                  <button
                    key={option}
                    onClick={() => setSortBy(option)}
                    className={`transition-colors py-1 ${
                      isActive 
                        ? "text-[#00354B] border-b-2 border-[#00354B] font-semibold" 
                        : "hover:text-gray-900 text-gray-400"
                    }`}
                  >
                    {option.replace("Price--", "Price: ")}
                  </button>
                );
              })}
            </div>
            
            <button 
              onClick={() => setIsFilterOpen(true)}
              className="flex items-center gap-2 border border-black rounded-full px-5 py-2 text-sm font-semibold hover:bg-gray-50 transition-colors"
            >
              Filter <SlidersHorizontal size={16} strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Product Grid or Empty State */}
        {sortedProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <SlidersHorizontal size={48} className="text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-1">No products found</h3>
            <p className="text-sm text-gray-500 max-w-xs mb-6">
              Try adjusting your filters or sorting criteria to find what you're looking for.
            </p>
            <button
              onClick={handleClearFilters}
              className="px-6 py-2 rounded-full border border-black text-sm font-semibold hover:bg-gray-50 transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8 pb-16">
            {sortedProducts.map((product) => (
               <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      {/* Filter Drawer Overlay */}
      {isFilterOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[110] transition-opacity"
          onClick={() => setIsFilterOpen(false)}
        />
      )}

      {/* Filter Drawer Body */}
      <div 
        className={`fixed inset-y-0 right-0 z-[120] w-full max-w-md bg-white shadow-2xl transform transition-transform duration-300 ease-in-out ${
          isFilterOpen ? "translate-x-0" : "translate-x-full"
        } flex flex-col h-full`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Filters</h2>
            <p className="text-xs text-gray-500">{sortedProducts.length} products found</p>
          </div>
          <button 
            onClick={() => setIsFilterOpen(false)}
            className="p-1 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Drawer Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Mobile Sort Options (Hidden on desktop) */}
          <div className="sm:hidden block border-b border-gray-100 pb-5">
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3">Sort By</h3>
            <div className="flex flex-col gap-2">
              {["Relevance", "Newest First", "Popularity", "Price--Low to High", "Price--High to Low"].map((option) => (
                <label key={option} className="flex items-center gap-3 cursor-pointer py-1 text-sm text-gray-700 hover:text-gray-900">
                  <input
                    type="radio"
                    name="sortByRadio"
                    checked={sortBy === option}
                    onChange={() => setSortBy(option)}
                    className="text-[#00354B] focus:ring-[#00354B] border-gray-300"
                  />
                  <span>{option.replace("Price--", "Price: ")}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Categories Filter */}
          {categories.length > 0 && (
            <div className="border-b border-gray-100 pb-5">
              <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3">Categories</h3>
              <div className="flex flex-col gap-2">
                {categories.map((cat) => (
                  <label key={cat._id} className="flex items-center gap-3 cursor-pointer py-1 text-sm text-gray-700 hover:text-gray-900">
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(cat.name)}
                      onChange={() => handleCategoryToggle(cat.name)}
                      className="rounded border-gray-300 text-[#00354B] focus:ring-[#00354B]"
                    />
                    <span className="capitalize">{cat.name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Price Range Filter */}
          <div className="border-b border-gray-100 pb-5">
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3">Price Range</h3>
            <div className="flex gap-3 items-center">
              <div className="flex-1">
                <label className="text-xs text-gray-500 block mb-1">Min Price ($)</label>
                <input
                  type="number"
                  placeholder="Min"
                  value={priceRange.min}
                  onChange={(e) => setPriceRange(prev => ({ ...prev, min: e.target.value }))}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[#00354B] focus:ring-1 focus:ring-[#00354B] focus:outline-none"
                />
              </div>
              <div className="text-gray-400 mt-5">-</div>
              <div className="flex-1">
                <label className="text-xs text-gray-500 block mb-1">Max Price ($)</label>
                <input
                  type="number"
                  placeholder="Max"
                  value={priceRange.max}
                  onChange={(e) => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[#00354B] focus:ring-1 focus:ring-[#00354B] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Stock Availability */}
          <div className="border-b border-gray-100 pb-5">
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3">Availability</h3>
            <label className="flex items-center gap-3 cursor-pointer py-1 text-sm text-gray-700 hover:text-gray-900">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={() => setInStockOnly(!inStockOnly)}
                className="rounded border-gray-300 text-[#00354B] focus:ring-[#00354B]"
              />
              <span>In Stock Only</span>
            </label>
          </div>

          {/* Tags / Collections Filter */}
          {allTags.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3">Tags & Collections</h3>
              <div className="flex flex-wrap gap-2">
                {allTags.map((tag) => {
                  const isSelected = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      onClick={() => handleTagToggle(tag)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                        isSelected
                          ? "bg-[#00354B] border-[#00354B] text-white shadow-sm"
                          : "bg-white border-gray-300 text-gray-600 hover:border-gray-400"
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Drawer Sticky Footer */}
        <div className="border-t border-gray-200 px-6 py-4 flex gap-4 bg-gray-50">
          <button
            onClick={handleClearFilters}
            className="flex-1 py-3 text-sm font-semibold text-gray-700 border border-gray-300 rounded-md hover:bg-gray-100 transition-colors"
          >
            Clear All
          </button>
          <button
            onClick={() => setIsFilterOpen(false)}
            className="flex-1 py-3 text-sm font-semibold text-white bg-[#00354B] hover:bg-[#002535] rounded-md transition-colors shadow-md"
          >
            Show {sortedProducts.length} Results
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;
