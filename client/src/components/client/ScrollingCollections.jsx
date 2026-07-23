import React, { useRef, useState, useEffect, forwardRef, useImperativeHandle } from "react";
// 1. FIXED: make sure this exactly matches your file name!
import ProductCard from "./ProductCard";
import UserService from "../../../service/UserService";
import { formatProduct } from "../../utils/productFormatter";


const ScrollingCollections = forwardRef((props, ref) => {
  const scrollRef = useRef(null);

  useImperativeHandle(ref, () => ({
    scroll: (direction) => {
      if (scrollRef.current) {
        const { current } = scrollRef;
        const scrollAmount = current.offsetWidth / 2 || 300;
        
        if (direction === "left") {
          current.scrollBy({ left: -scrollAmount, behavior: "smooth" });
        } else if (direction === "right") {
          current.scrollBy({ left: scrollAmount, behavior: "smooth" });
        }
      }
    }
  }));
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const { getProducts } = UserService();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const resData = await getProducts();

        if (resData.status === "success") {
          const formatted = resData.data.map(p => formatProduct(p));
          setFeaturedProducts(formatted);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    };

    fetchProducts();
  }, []);

  // 2. FIXED: Removed the unused `scroll` function so ESLint stops yelling!

  return (
    <div>
      <div className="max-w-screen-2xl mx-8 px-1 sm:px-5 mt-8 mb-8">
        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto scroll-smooth pb-2 scrollbar-hide"
        >
          {featuredProducts.map((product) => (
            <div key={product.id} className="w-[200px] sm:w-[240px] md:w-[280px] flex-shrink-0 pt-4 pb-8">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

export default ScrollingCollections;
