import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, AuthResponse } from '../types';
import { authService } from '../services/authService';
import socketService from '../services/socketService';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (signupData: any) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const isUserLike = (obj: any): obj is User => {
    return obj && typeof obj === 'object' && ('id' in obj || '_id' in obj || 'email' in obj);
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      const token = localStorage.getItem('accessToken');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const userData = await authService.getMe();
        if (isUserLike(userData)) {
          setUser(userData as User);
        } else {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          setUser(null);
        }

        socketService.connect(token);
      } catch (error) {
        console.error('Auth init failed:', error);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    init();
    return () => {
      socketService.disconnect();
    };
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = (await authService.login({ email, password })) as unknown;

      if (response && typeof response === 'object' && 'accessToken' in response && 'user' in response) {
        const authResp = response as AuthResponse;
        localStorage.setItem('accessToken', authResp.accessToken);
        if (authResp.refreshToken) localStorage.setItem('refreshToken', authResp.refreshToken);
        setUser(authResp.user);
        socketService.connect(authResp.accessToken);
      } else {
        throw new Error('Invalid login response');
      }
    } catch (err) {
      console.error('Login error:', err);
      throw err;
    }
  };

  const signup = async (signupData: any) => {
    try {
      const response = (await authService.signup(signupData)) as unknown;

      if (response && typeof response === 'object' && 'accessToken' in response && 'user' in response) {
        const authResp = response as AuthResponse;
        localStorage.setItem('accessToken', authResp.accessToken);
        if (authResp.refreshToken) localStorage.setItem('refreshToken', authResp.refreshToken);
        setUser(authResp.user);
        socketService.connect(authResp.accessToken);
      } else {
        throw new Error('Invalid signup response');
      }
    } catch (err) {
      console.error('Signup error:', err);
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setUser(null);
    socketService.disconnect();
  };

  // Derived states for compatibility with App.tsx
  const isAuthenticated = !!user;
  const isLoading = loading;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated,
        isLoading,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
