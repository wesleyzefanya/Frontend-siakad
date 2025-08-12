// src/views/auth/SignIn.jsx

import React, { useState } from 'react';
import {
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Input,
  Select,
  Text,
  useToast,
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from 'contexts/AuthContext';

export default function SignIn() {
  const [emailOrNis, setEmailOrNis] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('admin');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  // ✅ Simpan token berdasarkan role
  const saveTokenByRole = (role, token) => {
    localStorage.setItem(`token_${role}`, token);
    localStorage.setItem('token', token); // Simpan umum juga jika butuh
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!emailOrNis.trim() || !password) {
      toast({
        title: 'Input tidak lengkap',
        description: `Mohon isi ${role === 'siswa' ? 'NIS' : 'email'} dan password.`,
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      setLoading(false);
      return;
    }

    try {
      let user;
      if (role === 'siswa') {
        user = await login({ nis: emailOrNis, password, role });
      } else {
        user = await login({ email: emailOrNis, password, role });
      }

      console.log('USER LOGIN RESPONSE >>>', user);

      if (!user || !user.role) {
        throw new Error('Data user tidak valid. Coba login ulang.');
      }

      if (user.token) {
        saveTokenByRole(user.role, user.token);
      }

      // ✅ Redirect berdasarkan role
      switch (user.role) {
        case 'admin':
          navigate('/admin/dashboard');
          break;
        case 'guru':
          navigate('/guru1/dashboard');
          break;
        case 'siswa':
          navigate('/siswa/dashboard');
          break;
        default:
          navigate('/auth/sign-in');
      }
    } catch (err) {
      console.error('LOGIN ERROR >>>', err);
      const description =
        typeof err === 'string'
          ? err
          : err?.response?.data?.message ||
            err?.message ||
            'Login gagal. Coba lagi.';

      toast({
        title: 'Login Gagal',
        description,
        status: 'error',
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Flex
      direction="column"
      align="center"
      justify="center"
      minH="100vh"
      bg="gray.50"
      px={4}
    >
      <Box
        p={8}
        maxW="400px"
        w="full"
        bg="white"
        boxShadow="lg"
        borderRadius="xl"
      >
        <Text fontSize="2xl" fontWeight="bold" mb={6} textAlign="center">
          Login Multi-Role
        </Text>

        <form onSubmit={handleSubmit}>
          <FormControl mb={4}>
            <FormLabel>Role</FormLabel>
            <Select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="admin">Admin</option>
              <option value="guru">Guru</option>
              <option value="siswa">Siswa</option>
            </Select>
          </FormControl>

          <FormControl mb={4}>
            <FormLabel>{role === 'siswa' ? 'NIS' : 'Email'}</FormLabel>
            <Input
              type={role === 'siswa' ? 'text' : 'email'}
              value={emailOrNis}
              onChange={(e) => setEmailOrNis(e.target.value)}
              required
              autoComplete={role === 'siswa' ? 'off' : 'email'}
              placeholder={`Masukkan ${role === 'siswa' ? 'NIS' : 'email'}`}
            />
          </FormControl>

          <FormControl mb={6}>
            <FormLabel>Password</FormLabel>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              placeholder="Masukkan password"
            />
          </FormControl>

          <Button
            colorScheme="blue"
            w="full"
            type="submit"
            isLoading={loading}
          >
            Masuk
          </Button>
        </form>
      </Box>
    </Flex>
  );
}
