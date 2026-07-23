import useAxiosPrivate from "../src/hooks/useAxiosPrivet";

const WishlistService = () => {
    const axiosPrivate = useAxiosPrivate();

    const getWishlist = async () => {
        const response = await axiosPrivate.get("/api/wishlist");
        return response.data;
    };

    const addToWishlist = async (productId) => {
        const response = await axiosPrivate.post("/api/wishlist", { productId });
        return response.data;
    };

    const removeFromWishlist = async (productId) => {
        const response = await axiosPrivate.delete(`/api/wishlist/${productId}`);
        return response.data;
    };

    const clearWishlist = async () => {
        const response = await axiosPrivate.delete("/api/wishlist");
        return response.data;
    };

    return {
        getWishlist,
        addToWishlist,
        removeFromWishlist,
        clearWishlist,
    };
};

export default WishlistService;
