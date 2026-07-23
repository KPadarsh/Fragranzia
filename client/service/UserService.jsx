import useAxiosPrivate from "../src/hooks/useAxiosPrivet";
import axios from "axios";

const UserService = () => {
    const axiosPrivate = useAxiosPrivate();

    const registerUser = async (data) => {
        const response = await axios.post("/api/auth/register", data);
        return response.data;
    };

    const loginUser = async (data) => {
        const response = await axios.post("/api/auth/login", data);
        return response.data;
    };

    const googleLoginUser = async (tokenId) => {
        const response = await axios.post("/api/auth/google-login", { token: tokenId });
        return response.data;
    };

    const getProducts = async () => {
        const response = await axios.get("/api/products");
        return response.data;
    };

    const getCategories = async () => {
        const response = await axios.get("/api/categories");
        return response.data;
    };

    const getProductById = async (id) => {
        const response = await axios.get(`/api/products/${id}`);
        return response.data;
    };

    const getUserProfile = async () => {
        const response = await axiosPrivate.get("/api/auth/home");
        return response.data;
    };

    const updateUserProfile = async (data) => {
        const response = await axiosPrivate.put("/api/auth/profile", data);
        return response.data;
    };

    return {
        registerUser,
        loginUser,
        googleLoginUser,
        getProducts,
        getCategories,
        getProductById,
        getUserProfile,
        updateUserProfile,
    };
};

export default UserService;
