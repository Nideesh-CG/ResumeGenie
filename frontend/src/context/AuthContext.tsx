import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../lib/axios';
import { UserProfile, LoginRequest, RegisterRequest, AuthResponse } from '../types';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  register: (details: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updatedProfile: UserProfile) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('accessToken');
      if (token) {
        try {
          const response = await api.get('/auth/profile');
          // Response wrapper has data containing UserProfileDTO
          if (response.data?.success) {
            setUser(response.data.data);
          } else {
            localStorage.clear();
          }
        } catch (error) {
          console.error('Failed to load user profile on mount', error);
          localStorage.clear();
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (credentials: LoginRequest) => {
    try {
      const response = await api.post('/auth/login', credentials);
      if (response.data?.success) {
        const authData: AuthResponse = response.data.data;
        localStorage.setItem('accessToken', authData.accessToken);
        localStorage.setItem('refreshToken', authData.refreshToken);
        setUser(authData.user);
      } else {
        throw new Error(response.data?.message || 'Login failed');
      }
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || 'Login failed';
      throw new Error(errorMsg);
    }
  };

  const register = async (details: RegisterRequest) => {
    try {
      const response = await api.post('/auth/register', details);
      if (response.data?.success) {
        const authData: AuthResponse = response.data.data;
        localStorage.setItem('accessToken', authData.accessToken);
        localStorage.setItem('refreshToken', authData.refreshToken);
        setUser(authData.user);
      } else {
        throw new Error(response.data?.message || 'Registration failed');
      }
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || 'Registration failed';
      throw new Error(errorMsg);
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.warn('Logout request failed on backend', error);
    } finally {
      localStorage.clear();
      setUser(null);
    }
  };

  const updateProfile = (updatedProfile: UserProfile) => {
    setUser(updatedProfile);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
