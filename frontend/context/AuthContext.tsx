"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AuthUser, Role } from "@/types";

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (user: AuthUser) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem("woc_user");
    const storedToken = localStorage.getItem("woc_token");
    if (storedUser && storedToken) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem("woc_user");
      }
    }
    setLoading(false);
  }, []);

  const login = (userData: AuthUser) => {
    localStorage.setItem("woc_token", userData.token);
    localStorage.setItem("woc_user", JSON.stringify(userData));
    localStorage.setItem("woc_role", userData.role);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("woc_token");
    localStorage.removeItem("woc_user");
    localStorage.removeItem("woc_role");
    setUser(null);
    router.push("/");
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

// Redirect helper used by protected pages
export function roleHomePath(role: Role): string {
  switch (role) {
    case "customer":
      return "/customer/vendors";
    case "vendor":
      return "/vendor/dashboard";
    case "delivery":
      return "/delivery/dashboard";
    case "admin":
      return "/admin/dashboard";
  }
}
