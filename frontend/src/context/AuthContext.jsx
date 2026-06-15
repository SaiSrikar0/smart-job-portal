import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user on startup if token exists
  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get('/auth/profile');
        if (res.data.success) {
          setUser(res.data.user);
          setProfile(res.data.profile);
        }
      } catch (err) {
        console.error('Failed to load user session:', err.message);
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  // Login action
  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        
        // Load profile details
        const profileRes = await api.get('/auth/profile');
        setUser(profileRes.data.user);
        setProfile(profileRes.data.profile);
        return { success: true, user: profileRes.data.user };
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Login failed. Try again.';
      return { success: false, message: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Register action
  const register = async (userData) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/register', userData);
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        
        // Load profile details
        const profileRes = await api.get('/auth/profile');
        setUser(profileRes.data.user);
        setProfile(profileRes.data.profile);
        return { success: true, user: profileRes.data.user };
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Registration failed. Try again.';
      return { success: false, message: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Logout action
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setProfile(null);
  };

  // Refresh profile details in state
  const refreshProfile = async () => {
    try {
      const res = await api.get('/auth/profile');
      if (res.data.success) {
        setProfile(res.data.profile);
      }
    } catch (err) {
      console.error('Failed to refresh profile:', err.message);
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, register, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
