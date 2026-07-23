import React, { createContext, useState, useEffect } from 'react';
import useAuth from '../../hooks/useAuth';
import CartService from '../../../service/CartService';
import { formatProduct } from '../../utils/productFormatter';
import { toast } from 'react-hot-toast';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const { auth } = useAuth() || {};
  const { getCart, addToCart: apiAddToCart, updateQuantity: apiUpdateQuantity, removeFromCart: apiRemoveFromCart } = CartService();

  const isAuthenticated = !!auth?.accessToken;

  // Load cart items on mount or when auth state changes
  useEffect(() => {
    const loadCart = async () => {
      if (isAuthenticated) {
        try {
          const res = await getCart();
          if (res.status === "success" && res.data) {
            const items = res.data
              .filter(item => item && item.product)
              .map(item => ({
                product: formatProduct(item.product),
                quantity: item.quantity
              }));
            setCartItems(items);
          }
        } catch (error) {
          console.error("Error fetching cart from database:", error);
        }
      } else {
        setCartItems([]);
      }
    };
    loadCart();
  }, [auth, isAuthenticated]);

  const addToCart = async (product, quantity = 1) => {
    if (!isAuthenticated) {
      toast.error("Please sign in to add products to your cart.");
      return;
    }

    try {
      const res = await apiAddToCart(product._id || product.id, quantity);
      if (res.status === "success" && res.data) {
        const items = res.data
          .filter(item => item && item.product)
          .map(item => ({
            product: formatProduct(item.product),
            quantity: item.quantity
          }));
        setCartItems(items);
        toast.success(`${product.title || product.name || "Product"} added to cart!`);
      } else {
        toast.error("Failed to add product to cart.");
      }
    } catch (error) {
      console.error("Failed to add to cart in database:", error);
      toast.error(error.response?.data?.message || "Failed to add product to cart.");
    }
  };

  const updateQuantity = async (productId, newQuantity) => {
    if (!isAuthenticated) return;

    try {
      const res = await apiUpdateQuantity(productId, newQuantity);
      if (res.status === "success" && res.data) {
        const items = res.data
          .filter(item => item && item.product)
          .map(item => ({
            product: formatProduct(item.product),
            quantity: item.quantity
          }));
        setCartItems(items);
      } else {
        toast.error("Failed to update cart quantity.");
      }
    } catch (error) {
      console.error("Failed to update cart quantity in database:", error);
      toast.error(error.response?.data?.message || "Failed to update quantity.");
    }
  };

  const removeFromCart = async (productId) => {
    if (!isAuthenticated) return;

    try {
      const res = await apiRemoveFromCart(productId);
      if (res.status === "success" && res.data) {
        const items = res.data
          .filter(item => item && item.product)
          .map(item => ({
            product: formatProduct(item.product),
            quantity: item.quantity
          }));
        setCartItems(items);
        toast.success("Product removed from cart.");
      } else {
        toast.error("Failed to remove product from cart.");
      }
    } catch (error) {
      console.error("Failed to remove item from cart in database:", error);
      toast.error(error.response?.data?.message || "Failed to remove product from cart.");
    }
  };

  return (
    <CartContext.Provider value={{ cartItems, updateQuantity, removeFromCart, addToCart }}>
      {children}
    </CartContext.Provider>
  );
};
