// src/context/AuthContext.jsx
import React, { createContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  login as loginService,
  logout as logoutService,
} from "../admin/pages/api/authService";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();

  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("auth_user");
    return raw ? JSON.parse(raw) : null;
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem("token") || null;
  });

  const [loading, setLoading] = useState(false);

  // Set default axios auth header
  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
      if (user) localStorage.setItem("auth_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("token");
      localStorage.removeItem("auth_user");
    }
  }, [token, user]);

  const login = async (email, password, remember = true) => {
    setLoading(true);
    try {
      const res = await loginService(email, password);
      const { token: accessToken, user: userData } = res;

      setToken(accessToken);
      setUser(userData);

      if (remember) {
        localStorage.setItem("token", accessToken);
        localStorage.setItem("auth_user", JSON.stringify(userData));
      }

      return { token: accessToken, user: userData };
    } catch (err) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await logoutService(token);
    } catch (err) {
      console.error("Logout failed:", err);
    } finally {
      setToken(null);
      setUser(null);
      localStorage.removeItem("token");
      localStorage.removeItem("auth_user");
      navigate("/auth/sign-in");
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
