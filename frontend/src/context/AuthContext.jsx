import { createContext, useContext, useEffect, useMemo, useState } from "react";
import * as authService from "../services/authService";
import { disconnectSocket } from "../socket/socket";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const hydrate = async () => {
    const token = localStorage.getItem("rtc_token");
    const cachedUser = localStorage.getItem("rtc_user");

    if (!token) {
      setLoading(false);
      return;
    }

    if (cachedUser) {
      setUser(JSON.parse(cachedUser));
    }

    try {
      const me = await authService.getMe();
      setUser(me);
      localStorage.setItem("rtc_user", JSON.stringify(me));
    } catch (error) {
      localStorage.removeItem("rtc_token");
      localStorage.removeItem("rtc_user");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    hydrate();
  }, []);

  const login = async (payload) => {
    const data = await authService.login(payload);
    localStorage.setItem("rtc_token", data.token);
    localStorage.setItem("rtc_user", JSON.stringify(data));
    setUser(data);
    return data;
  };

  const register = async (payload) => {
    const data = await authService.register(payload);
    localStorage.setItem("rtc_token", data.token);
    localStorage.setItem("rtc_user", JSON.stringify(data));
    setUser(data);
    return data;
  };

  const logout = () => {
    disconnectSocket();
    localStorage.removeItem("rtc_token");
    localStorage.removeItem("rtc_user");
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      register,
      logout,
      setUser,
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
};
