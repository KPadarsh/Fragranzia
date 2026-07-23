import useAxiosPrivate from "../src/hooks/useAxiosPrivet";

const CartService = () => {
    const axiosPrivate = useAxiosPrivate();

    const getCart = async () => {
        const response = await axiosPrivate.get("/api/cart");
        return response.data;
    };

    const addToCart = async (productId, quantity) => {
        const response = await axiosPrivate.post("/api/cart", { productId, quantity });
        return response.data;
    };

    const updateQuantity = async (productId, quantity) => {
        const response = await axiosPrivate.put(`/api/cart/${productId}`, { quantity });
        return response.data;
    };

    const removeFromCart = async (productId) => {
        const response = await axiosPrivate.delete(`/api/cart/${productId}`);
        return response.data;
    };

    const clearCart = async () => {
        const response = await axiosPrivate.delete("/api/cart");
        return response.data;
    };

    return {
        getCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
    };
};

export default CartService;
