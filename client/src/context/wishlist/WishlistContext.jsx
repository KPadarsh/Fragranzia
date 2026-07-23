import React, { createContext, useState, useEffect } from 'react';
import useAuth from '../../hooks/useAuth';
import WishlistService from '../../../service/WishlistService';
import { formatProduct } from '../../utils/productFormatter';
import { toast } from 'react-hot-toast';

export const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const { auth } = useAuth() || {};
  const { getWishlist, addToWishlist: apiAddToWishlist, removeFromWishlist: apiRemoveFromWishlist } = WishlistService();

  const isAuthenticated = !!auth?.accessToken;

  // Load wishlist items on mount or when auth state changes
  useEffect(() => {
    const loadWishlist = async () => {
      if (isAuthenticated) {
        try {
          const res = await getWishlist();
          if (res.status === "success" && res.data) {
            const items = res.data
              .filter(item => item.product)
              .map(item => ({
                product: formatProduct(item.product)
              }));
            setWishlistItems(items);
          }
        } catch (error) {
          console.error("Error fetching wishlist from database:", error);
        }
      } else {
        setWishlistItems([]);
      }
    };
    loadWishlist();
  }, [auth, isAuthenticated]);

  const toggleWishlist = async (product) => {
    const formattedProduct = formatProduct(product);
    if (!formattedProduct) return;
    if (!isAuthenticated) {
      toast.error("Please sign in to manage your wishlist.");
      return;
    }

    try {
      const isAlreadyWishlisted = wishlistItems.some(item => item.product && item.product.id === formattedProduct.id);
      let res;
      if (isAlreadyWishlisted) {
        res = await apiRemoveFromWishlist(formattedProduct.id);
      } else {
        res = await apiAddToWishlist(formattedProduct.id);
      }
      if (res.status === "success" && res.data) {
        const items = res.data
          .filter(item => item.product)
          .map(item => ({
            product: formatProduct(item.product)
          }));
        setWishlistItems(items);
        if (isAlreadyWishlisted) {
          toast.success(`${formattedProduct.title || formattedProduct.name || "Product"} removed from wishlist.`);
        } else {
          toast.success(`${formattedProduct.title || formattedProduct.name || "Product"} added to wishlist!`);
        }
      } else {
        toast.error("Failed to update wishlist.");
      }
    } catch (error) {
      console.error("Failed to toggle wishlist in database:", error);
      toast.error(error.response?.data?.message || "Failed to update wishlist.");
    }
  };

  const removeFromWishlist = async (productId) => {
    if (!isAuthenticated) return;

    try {
      const res = await apiRemoveFromWishlist(productId);
      if (res.status === "success" && res.data) {
        const items = res.data
          .filter(item => item.product)
          .map(item => ({
            product: formatProduct(item.product)
          }));
        setWishlistItems(items);
        toast.success("Removed from wishlist.");
      } else {
        toast.error("Failed to remove item from wishlist.");
      }
    } catch (error) {
      console.error("Failed to remove item from wishlist in database:", error);
      toast.error(error.response?.data?.message || "Failed to remove item from wishlist.");
    }
  };

  return (
    <WishlistContext.Provider value={{ wishlistItems, toggleWishlist, removeFromWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};
