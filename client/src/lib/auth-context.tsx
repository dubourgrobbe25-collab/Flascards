import { createContext, useContext, useState, useCallback } from "react";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import type { User } from "@shared/schema";
import { apiRequest } from "./queryClient";

interface AuthContextType {
  user: User | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
  activatePro: (code: string) => Promise<{ success: boolean; error?: string }>;
  recordAnswer: (correct: boolean) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const queryClient = useQueryClient();

  const login = useCallback(async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    try {
      const response = await apiRequest("POST", "/api/auth/login", { username, password });
      const userData = await response.json();
      setUser(userData as User);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || "Login failed" };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    try {
      const response = await apiRequest("POST", "/api/auth/register", { username, password });
      const userData = await response.json();
      setUser(userData as User);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || "Registration failed" };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser((prev) => prev ? { ...prev, ...updates } : null);
  }, []);

  const activatePro = useCallback(async (code: string): Promise<{ success: boolean; error?: string }> => {
    if (!user) return { success: false, error: "Not logged in" };
    
    try {
      const response = await apiRequest("POST", `/api/users/${user.id}/activate-pro`, { code });
      const userData = await response.json();
      setUser(userData as User);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || "Invalid code" };
    }
  }, [user]);

  const recordAnswer = useCallback(async (correct: boolean): Promise<void> => {
    if (!user) return;
    
    try {
      const response = await apiRequest("POST", `/api/users/${user.id}/answer`, { correct });
      const result = await response.json();
      setUser(result.user as User);
    } catch (error) {
      console.error("Failed to record answer:", error);
    }
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: !!user,
        isLoading,
        login,
        register,
        logout,
        updateUser,
        activatePro,
        recordAnswer,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
