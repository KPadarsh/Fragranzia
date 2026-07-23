import useAxiosPrivate from "../src/hooks/useAxiosPrivet";

const OrderService = () => {
    const axiosPrivate = useAxiosPrivate();

    const createOrder = async (orderData) => {
        const response = await axiosPrivate.post("/api/orders", orderData);
        return response.data;
    };

    const getMyOrders = async () => {
        const response = await axiosPrivate.get("/api/orders/my-orders");
        return response.data;
    };

    const getMyOrderDetails = async (orderId) => {
        const response = await axiosPrivate.get(`/api/orders/my-orders/${orderId}`);
        return response.data;
    };

    const cancelOrder = async (orderId) => {
        const response = await axiosPrivate.put(`/api/orders/my-orders/${orderId}/cancel`);
        return response.data;
    };

    const returnOrder = async (orderId, returnReason, isDamaged) => {
        const response = await axiosPrivate.put(`/api/orders/my-orders/${orderId}/return`, { returnReason, isDamaged });
        return response.data;
    };

    return {
        createOrder,
        getMyOrders,
        getMyOrderDetails,
        cancelOrder,
        returnOrder,
    };
};

export default OrderService;
