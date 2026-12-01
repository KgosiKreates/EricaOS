import axios, {AxiosError} from "axios";
import { ACCESS_TOKEN, REFRESH_TOKEN } from "./constants";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem(ACCESS_TOKEN);

        // Don't send Authorization headers to auth endpoints.
        const authEndpoints = [
            "/accounts/token/",
            "/accounts/token/refresh/",
        ];

        if (config.url && authEndpoints.includes(config.url)) {
            delete config.headers.Authorization;
            return config;
        }

        if (token && token !== "undefined") {
            config.headers.Authorization = `Bearer ${token}`;
        } else {
            delete config.headers.Authorization;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config;
        
        if (!error.response) {
            if (!originalRequest._networkRetry) {
                originalRequest._networkRetry = true;
                try {
                    return await api(originalRequest);
                } catch (retryErr) {

                    if (axios.isAxiosError(retryErr)) {
                        retryErr.message = "Couldn't reach the server. Check your connection and try again.";
                    }
                    
                    return Promise.reject(retryErr);
                }
            }
            error.message = "Couldn't reach the server. Check your connection and try again.";
            return Promise.reject(error);
        }

        // Don't try refreshing after failed auth requests.
        const authEndpoints = [
            "/accounts/token/",
            "/accounts/token/refresh/",
        ];

        if (authEndpoints.includes(originalRequest?.url)) {
            return Promise.reject(error);
        }

        if (
            error.response?.status === 401 &&
            !originalRequest._retry
        ) {
            originalRequest._retry = true;

            const refreshToken = localStorage.getItem(REFRESH_TOKEN);
            
            // checks if refreshToken exists and isn't undefined. if so, clear both refresh and access and login again
            if (!refreshToken || refreshToken === "undefined") {
                localStorage.removeItem(ACCESS_TOKEN);
                localStorage.removeItem(REFRESH_TOKEN);

                window.location.href = "/login";

                error.message = "Session expired. Please login again."
                return Promise.reject(error);
            }
            
            // if refresh token exists, submit it to backend to request a new access token before retrying the initial request
            try {
                const res = await api.post("/accounts/token/refresh/", {
                    refresh: refreshToken,
                });

                const newAccessToken = res.data.access;

                if (!newAccessToken || newAccessToken === "undefined") {
                    throw new Error("Invalid access token returned.");
                }

                localStorage.setItem(ACCESS_TOKEN, newAccessToken);

                originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

                return api(originalRequest);
            } catch (err) {
                localStorage.removeItem(ACCESS_TOKEN);
                localStorage.removeItem(REFRESH_TOKEN);

                window.location.href = "/login";
                
                if (axios.isAxiosError(err)) {
                    err.message = "Session expired. Please login again.";
                }
                
                return Promise.reject(err);
            }
        }

        return Promise.reject(error);
    }
);

export default api;