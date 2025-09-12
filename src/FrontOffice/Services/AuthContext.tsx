import Cookies from 'js-cookie';
import React, { createContext, useContext, useState, useEffect, ReactNode, Dispatch, SetStateAction } from 'react';
import { userModel } from '../../Types/userInterface';

interface AuthContextType {
  isAuthenticated: boolean;
  role: string | null;
  login: (token: string, role: string, user: userModel) => void;
  logout: () => void;
  loading: boolean;
  setLoading: Dispatch<SetStateAction<boolean>>;
  user: userModel | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const storedRole = sessionStorage.getItem("wertyuwertxc");
  const storedUser = sessionStorage.getItem("ukjytrser");
  const [role, setRole] = useState<string | null>(storedRole);
  const [loading, setLoading] = useState<boolean>(false);
  const [user, setUser] = useState<userModel | null>(JSON.parse(storedUser as string));
  
  useEffect(() => {
    const token = Cookies.get("valoicprovakdj");
    const storedRole = sessionStorage.getItem("wertyuwertxc");
    const storedUser = sessionStorage.getItem("ukjytrser");

    if (token && storedRole && storedUser) {
      setIsAuthenticated(true);
      setRole(storedRole);
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = async (token: string, role: string, user: userModel) => {
    setLoading(true);
    try {
      Cookies.set("valoicprovakdj", token, { expires: 7 });
      sessionStorage.setItem("wertyuwertxc", role);
      sessionStorage.setItem("ukjytrser", JSON.stringify(user));
      setIsAuthenticated(true);
      setRole(role);
      setUser(user);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    setRole(null);
    setUser(null);
    Cookies.remove("valoicprovakdj");
    sessionStorage.removeItem("wertyuwertxc");
    sessionStorage.removeItem("ukjytrser");
  };

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, role, user, loading, setLoading, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

