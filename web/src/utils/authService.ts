import api from '../api/api'
import { REFRESH_TOKEN, ACCESS_TOKEN } from "../api/constants"

interface LoginCredentials {
    email: string;
    password: string;
}

export const login = async({email, password}: LoginCredentials) => {
    
    const res = await api.post("/accounts/token/", {email, password})
    
    localStorage.setItem(ACCESS_TOKEN, res.data.access)
    localStorage.setItem(REFRESH_TOKEN, res.data.refresh)

    return res.data;
}

interface RegisterData {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    confirmPassword: string;
}

export const register = async (userData: RegisterData) => {
    const res = await api.post("/accounts/register/", userData);

    return res.data;
}

export function logout() {

    localStorage.removeItem(ACCESS_TOKEN)
    localStorage.removeItem(REFRESH_TOKEN)

    return {"status": 200, "message": "Logged out successfully"}
}

export const refresh = async() => {

    const refreshToken = localStorage.getItem(REFRESH_TOKEN)

    if (!refreshToken) return null;

    const res = await api.post("/accounts/token/refresh/", {
        refresh: refreshToken
    });

    localStorage.setItem(ACCESS_TOKEN, res.data.access);

    return res.data.access;

}

export const handleGoogleSuccess = async ({ code }: {code: string}) => {
    const res = await api.post("/accounts/google-login/", {
        code,
    });

    localStorage.setItem(ACCESS_TOKEN, res.data.access);
    localStorage.setItem(REFRESH_TOKEN, res.data.refresh);

    return res.data;
};