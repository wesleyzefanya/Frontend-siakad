import React from 'react';
import { useAuth } from 'contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { Center, Spinner } from '@chakra-ui/react';

/**
 * Membungkus route yang hanya bisa diakses jika user sudah login dan sesuai role.
 * 
 * @param {ReactNode} children - Komponen yang dirender jika lolos validasi.
 * @param {string[]} allowedRoles - (Opsional) Role yang diizinkan mengakses halaman.
 */
export default function ProtectedRoute({ children, allowedRoles }) {
  const { currentUser, isAuthLoading } = useAuth();

  // Loading state
  if (isAuthLoading) {
    return (
      <Center minH="100vh">
        <Spinner size="lg" color="blue.500" />
      </Center>
    );
  }

  // Jika belum login
  if (!currentUser) {
    return <Navigate to="/auth/sign-in" replace />;
  }

  // Jika login tapi role tidak cocok
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    // Kalau belum ada /auth/unauthorized, fallback ke /auth
    return <Navigate to="/auth/unauthorized" replace />;
  }

  return <>{children}</>;
}
