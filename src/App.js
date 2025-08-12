import './assets/css/App.css';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ChakraProvider, Spinner, Center } from '@chakra-ui/react';
import { useState } from 'react';

import AuthLayout from './layouts/auth';
import AdminLayout from './layouts/admin';
import GuruDashboardLayout from './layouts/guru';
import Guru1DashboardLayout from './layouts/guru1'; // ✅ Guru1 layout
import SiswaDashboardLayout from './layouts/siswa';

import initialTheme from './theme/theme';
import { AuthProvider, useAuth } from 'contexts/AuthContext';
import ProtectedRoute from 'components/ProtectedRoute';

function DashboardRedirector() {
  const { currentUser } = useAuth();

  if (!currentUser) return <Navigate to="/auth/sign-in" replace />;

  switch (currentUser.role) {
    case 'admin':
      return <Navigate to="/admin" replace />;
    case 'guru':
      return <Navigate to="/guru1" replace />; // ✅ ubah ke guru1
    case 'siswa':
      return <Navigate to="/siswa" replace />;
    default:
      return <Navigate to="/auth/sign-in" replace />;
  }
}


export default function Main() {
  const [currentTheme, setCurrentTheme] = useState(initialTheme);

  return (
    <ChakraProvider theme={currentTheme}>
      <AuthProvider>
        <AppRoutes setCurrentTheme={setCurrentTheme} />
      </AuthProvider>
    </ChakraProvider>
  );
}

function AppRoutes({ setCurrentTheme }) {
  const { currentUser, isAuthLoading } = useAuth();

  if (isAuthLoading) {
    return (
      <Center minH="100vh">
        <Spinner size="xl" color="blue.500" />
      </Center>
    );
  }

  return (
    <Routes>
      {/* AUTH */}
      <Route path="auth/*" element={<AuthLayout />} />

      {/* REDIRECT ROOT */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardRedirector />
          </ProtectedRoute>
        }
      />

      {/* ADMIN */}
      <Route
        path="admin/*"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminLayout user={currentUser} setTheme={setCurrentTheme} />
          </ProtectedRoute>
        }
      />

      {/* GURU LAMA */}
      <Route
        path="guru/*"
        element={
          <ProtectedRoute allowedRoles={['guru']}>
            <GuruDashboardLayout user={currentUser} setTheme={setCurrentTheme} />
          </ProtectedRoute>
        }
      />

      {/* GURU1 BARU */}
      <Route
        path="guru1/*"
        element={
          <ProtectedRoute allowedRoles={['guru']}>
            <Guru1DashboardLayout user={currentUser} setTheme={setCurrentTheme} />
          </ProtectedRoute>
        }
      />

      {/* SISWA */}
      <Route
        path="siswa/*"
        element={
          <ProtectedRoute allowedRoles={['siswa']}>
            <SiswaDashboardLayout user={currentUser} setTheme={setCurrentTheme} />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
