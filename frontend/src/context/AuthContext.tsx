import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { User, LoginCredentials, RegisterCredentials } from '../types/auth.types';
import { authService } from '../services/auth.service';
import api from '../lib/axios';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  updateUser: (data: Partial<User>) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUser({ _id: payload.sub, username: payload.username, email: '' }); 
        
        // Fetch full profile info
        api.get<User>('/users/me').then(res => {
          setUser(res.data);
        }).catch(() => {
          logout();
        });
      } catch (err) {
        console.error('Failed to parse token', err);
        logout();
      }
    }
    setIsLoading(false);
  }, [token]);

  const login = async (credentials: LoginCredentials) => {
    const { access_token, user: userData } = await authService.login(credentials);
    setToken(access_token);
    setUser(userData);
    localStorage.setItem('token', access_token);
  };

  const register = async (credentials: RegisterCredentials) => {
    const { access_token, user: userData } = await authService.register(credentials);
    setToken(access_token);
    setUser(userData);
    localStorage.setItem('token', access_token);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
  };

  const updateUser = (data: Partial<User>) => {
    setUser(prev => prev ? { ...prev, ...data } : null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      isAuthenticated: !!token,
      isLoading,
      login,
      register,
      updateUser,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
