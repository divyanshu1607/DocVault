import React, { createContext, useContext, useState, useEffect } from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("docvault_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() =>
    localStorage.getItem("docvault_token"),
  );

  const [loading, setLoading] = useState(true);

  // Check authentication when application starts
  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem("docvault_token");

      if (!savedToken) {
        setUser(null);
        setToken(null);
        setLoading(false);
        return;
      }

      try {
        const res = await api.get("/auth/me");

        if (res.data.success && res.data.user) {
          setUser(res.data.user);

          localStorage.setItem("docvault_user", JSON.stringify(res.data.user));
        } else {
          throw new Error("Unable to verify user session");
        }
      } catch (error) {
        console.error(
          "Authentication check failed:",
          error.response?.data?.message || error.message,
        );

        setUser(null);
        setToken(null);

        localStorage.removeItem("docvault_token");
        localStorage.removeItem("docvault_user");
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  // Login User
  const login = async (email, password) => {
    const res = await api.post("/auth/login", {
      email,
      password,
    });

    if (res.data.success) {
      const { user, token } = res.data;

      setUser(user);
      setToken(token);

      localStorage.setItem("docvault_token", token);

      localStorage.setItem("docvault_user", JSON.stringify(user));

      return {
        success: true,
        user,
      };
    }

    return {
      success: false,
      message: res.data.message,
    };
  };

  // Register User
  const register = async (userData) => {
    const res = await api.post("/auth/register", userData);

    if (res.data.success) {
      const { user, token } = res.data;

      setUser(user);
      setToken(token);

      localStorage.setItem("docvault_token", token);

      localStorage.setItem("docvault_user", JSON.stringify(user));

      return {
        success: true,
        user,
      };
    }

    return {
      success: false,
      message: res.data.message,
    };
  };

  // Logout User
  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.warn("Logout error:", error.message);
    } finally {
      setUser(null);
      setToken(null);

      localStorage.removeItem("docvault_token");
      localStorage.removeItem("docvault_user");

      window.location.href = "/login";
    }
  };

  // Update User Profile
  const updateProfileState = (updatedUser) => {
    setUser((previousUser) => {
      if (!previousUser) return null;

      const mergedUser = {
        ...previousUser,
        ...updatedUser,
      };

      localStorage.setItem("docvault_user", JSON.stringify(mergedUser));

      return mergedUser;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        updateProfileState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom Authentication Hook
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};
