import axios from "axios";

// const apiUrl = import.meta.env.VITE_BACKEND_URL;
const apiUrl = "http://localhost:5000"


export const BASE_URL = apiUrl;
export const MEDIA_URL = apiUrl;

const axiosInstance = axios.create({
  baseURL: BASE_URL
});

export default axiosInstance;

export const axiosPrivate = axios.create({
  baseURL: BASE_URL
});