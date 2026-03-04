import React, { createContext, useContext, useState, useEffect } from "react";
import * as apiService from "../services/api";
import API from "../services/api";

// ===============================
// 🔐 Create Auth Context
// ===============================
// 🔐 Create Auth Context
// ===============================
const AuthContext = createContext(null);

// ===============================
// 📦 Auth Provider Component
// ===============================
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        checkUserStatus();
    }, []);

    const checkUserStatus = async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            setLoading(false);
            return;
        }

        try {
            const res = await apiService.getMe();
            setUser(res.data);
        } catch (err) {
            console.error("Failed to fetch user:", err);
            localStorage.removeItem("token");
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    const login = async (credentials) => {
        const res = await apiService.login(credentials);
        localStorage.setItem("token", res.data.access_token);
        setUser(res.data.user);
        return res.data;
    };

    const register = async (userData) => {
        const res = await apiService.register(userData);
        localStorage.setItem("token", res.data.access_token);
        setUser(res.data.user);
        return res.data;
    };

    const logout = () => {
        localStorage.removeItem("token");
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, setUser }}>
            {children}
        </AuthContext.Provider>
    );
};

// ===============================
// 🔐 useAuth Hook
// ===============================
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};

export default API;
