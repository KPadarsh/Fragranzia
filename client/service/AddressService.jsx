import useAxiosPrivate from "../src/hooks/useAxiosPrivet";

const AddressService = () => {
    const axiosPrivate = useAxiosPrivate();

    const getAddresses = async () => {
        const response = await axiosPrivate.get("/api/addresses");
        return response.data;
    };

    const addAddress = async (data) => {
        const response = await axiosPrivate.post("/api/addresses", data);
        return response.data;
    };

    const updateAddress = async (id, data) => {
        const response = await axiosPrivate.put(`/api/addresses/${id}`, data);
        return response.data;
    };

    const deleteAddress = async (id) => {
        const response = await axiosPrivate.delete(`/api/addresses/${id}`);
        return response.data;
    };

    const setDefaultAddress = async (id) => {
        const response = await axiosPrivate.put(`/api/addresses/${id}/default`);
        return response.data;
    };

    return {
        getAddresses,
        addAddress,
        updateAddress,
        deleteAddress,
        setDefaultAddress,
    };
};

export default AddressService;
