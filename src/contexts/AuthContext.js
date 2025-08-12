// src/contexts/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const navigate = useNavigate();

  const setAuthUser = (user) => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('token', user.token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${user.token}`;
      setCurrentUser(user);
    } else {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
      setCurrentUser(null);
    }
  };

  const login = async (credentials) => {
    setIsAuthLoading(true);
    const { role } = credentials;

    let endpoint = '';
    let payload = {};

    switch (role) {
      case 'admin':
        endpoint = 'http://localhost:8000/api/auth/admin/login';
        payload = { email: credentials.email, password: credentials.password };
        break;
      case 'guru':
        endpoint = 'http://localhost:8000/api/auth/guru/login';
        payload = { email: credentials.email, password: credentials.password };
        break;
      case 'siswa':
        endpoint = 'http://localhost:8000/api/auth/siswa/login';
        payload = { nis: credentials.nis, password: credentials.password };
        break;
      default:
        throw new Error('Role tidak valid.');
    }

    try {
      const res = await axios.post(endpoint, payload);
      const { user, token } = res.data;

      const authUser = {
        ...user,
        token,
        role: user?.role || role,
      };

      console.log('LOGIN RESPONSE:', res.data);
      setAuthUser(authUser);
      return authUser;
    } catch (err) {
      const msg = err.response?.data?.message || 'Login gagal.';
      throw msg;
    } finally {
      setIsAuthLoading(false);
    }
  };

  const logout = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      if (!user) return;

      let endpoint = '';
      switch (user.role) {
        case 'admin':
          endpoint = 'http://localhost:8000/api/auth/admin/logout';
          break;
        case 'guru':
          endpoint = 'http://localhost:8000/api/auth/guru/logout';
          break;
        case 'siswa':
          endpoint = 'http://localhost:8000/api/auth/siswa/logout';
          break;
        default:
          return;
      }

      await axios.post(endpoint, {}, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
    } catch (error) {
      console.warn('Logout gagal:', error);
    } finally {
      setAuthUser(null);
      navigate('/auth/sign-in');
    }
  };

  const refreshUser = async () => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || !user.token || !user.role) return;

    let endpoint = '';
    switch (user.role) {
      case 'admin':
        endpoint = 'http://localhost:8000/api/auth/admin/me';
        break;
      case 'guru':
        endpoint = 'http://localhost:8000/api/auth/guru/me';
        break;
      case 'siswa':
        endpoint = 'http://localhost:8000/api/auth/siswa/me';
        break;
      default:
        return;
    }

    try {
      const res = await axios.get(endpoint, {
        headers: { Authorization: `Bearer ${user.token}` },
      });

      const updatedUser = {
        ...res.data,
        token: user.token,
        role: user.role,
      };

      setAuthUser(updatedUser);
    } catch (err) {
      console.error('Gagal refresh user:', err);
      logout();
    }
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setAuthUser(parsedUser);
    } else {
      setAuthUser(null);
    }
    setIsAuthLoading(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        login,
        logout,
        refreshUser,
        isAuthLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
