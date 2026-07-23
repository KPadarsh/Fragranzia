import React from "react";
import useAxiosPrivate from "../src/hooks/useAxiosPrivet";

const AdminService = () => {

    const axiosPrivate = useAxiosPrivate();

    const getProduct = async () => {
        const response = await axiosPrivate.get("/api/products?admin=true");
        return response.data;
    };

    const postProduct = async (data) => {
        const response = await axiosPrivate.post("/api/products", data);
        return response.data;
    };

    const putProduct = async (productId, data) => {
        const response = await axiosPrivate.put(`/api/products/${productId}`, data);
        return response.data;
    };

    const deleteProduct = async (productId) => {
        const response = await axiosPrivate.delete(`/api/products/${productId}`);
        return response.data;
    };

    const toggleBlockProduct = async (productId) => {
        const response = await axiosPrivate.put(`/api/products/${productId}/toggle-block`);
        return response.data;
    };

    const getCategory = async () => {
        const response = await axiosPrivate.get("/api/categories?admin=true");
        return response.data;
    };

    const getActiveCategories = async () => {
        const response = await axiosPrivate.get("/api/categories");
        return response.data;
    };

    const postCategory = async (data) => {
        const response = await axiosPrivate.post("/api/categories", data);
        return response.data;
    };

    const putCategory = async (categoryId, data) => {
        const response = await axiosPrivate.put(`/api/categories/${categoryId}`, data);
        return response.data;
    };

    const deleteCategory = async (categoryId) => {
        const response = await axiosPrivate.delete(`/api/categories/${categoryId}`);
        return response.data;
    };

    const toggleBlockCategory = async (categoryId) => {
        const response = await axiosPrivate.put(`/api/categories/${categoryId}/toggle-block`);
        return response.data;
    };

    const getOrders = async () => {
        const response = await axiosPrivate.get("/api/orders");
        return response.data;
    };

    const updateDeliveryStatus = async (orderId, deliveryStatus) => {
        const response = await axiosPrivate.put(`/api/orders/${orderId}/delivery-status`, { deliveryStatus });
        return response.data;
    };

    const getUsers = async (searchQuery = "") => {
        const response = await axiosPrivate.get(`/api/users?search=${encodeURIComponent(searchQuery)}`);
        return response.data;
    };

    const toggleBlockUser = async (userId) => {
        const response = await axiosPrivate.put(`/api/users/${userId}/toggle-block`);
        return response.data;
    };

    const deleteUser = async (userId) => {
        const response = await axiosPrivate.delete(`/api/users/${userId}`);
        return response.data;
    };

    return { 
        getProduct,
        postProduct,
        putProduct,
        deleteProduct,
        toggleBlockProduct,
        getCategory,
        getCategories: getCategory,
        getActiveCategories,
        postCategory,
        putCategory,
        deleteCategory,
        toggleBlockCategory,
        getOrders,
        updateDeliveryStatus,
        getUsers,
        toggleBlockUser,
        deleteUser
    };
};

export default AdminService;
