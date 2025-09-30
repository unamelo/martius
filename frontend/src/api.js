import axios from "axios";
import { ACCESS_TOKEN, REFRESH_TOKEN } from "./constants";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL
});

// Function to check if token is expired
const isTokenExpired = (token) => {
    if (!token) return true;
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        // Check if token is expired (exp is in seconds, Date.now() is in milliseconds)
        return payload.exp * 1000 < Date.now();
    } catch (error) {
        console.error('Error checking token expiration:', error);
        return true;
    }
};

// Request interceptor to add token to requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem(ACCESS_TOKEN);
        if (token) {
            // Check if token is expired before adding it
            if (isTokenExpired(token)) {
                // Token is expired, trigger logout
                window.dispatchEvent(new Event('auth:tokenRefreshFailed'));
                return Promise.reject({ 
                    response: { status: 401 },
                    config 
                });
            }
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor to handle unauthorized errors
api.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error) => {
        // If error is 401, trigger logout
        if (error.response?.status === 401) {
            window.dispatchEvent(new Event('auth:tokenRefreshFailed'));
        }
        return Promise.reject(error);
    }
);

export default api;