import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Box,
  SimpleGrid,
  Heading,
  Text,
  useColorModeValue,
  Avatar,
  VStack,
  Spinner,
  Center,
} from '@chakra-ui/react';
import Card from 'components/card/Card';
import BarChart from 'components/charts/BarChart';
import { useAuth } from 'contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const GuruDashboard = () => {
  const textColor = useColorModeValue('gray.700', 'white');
  const { currentUser, isAuthLoading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    // Redirect ke login kalau tidak ada user atau bukan guru
    if (!isAuthLoading && (!currentUser || currentUser.role !== 'guru')) {
      navigate('/auth/sign-in');
    }
  }, [currentUser, isAuthLoading, navigate]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/auth/guru/dashboard-stats', {
          headers: {
            Authorization: `Bearer ${currentUser.token}`,
          },
        });
        setStats(res.data);
      } catch (error) {
        console.error('Gagal mengambil data dashboard guru:', error);
      }
    };

    if (currentUser?.token) {
      fetchStats();
    }
  }, [currentUser]);

  if (isAuthLoading || !currentUser) {
    return (
      <Center minH="70vh">
        <Spinner size="xl" color="blue.500" />
      </Center>
    );
  }

  if (!stats) {
    return (
      <Box p="6">
        <Text>Memuat data...</Text>
      </Box>
    );
  }

  return (
    <Box p="6">
      <Heading mb="6">Dashboard Guru</Heading>

      <SimpleGrid columns={{ base: 1, md: 4 }} spacing="24px" mb="40px">
        <Card p="20px" borderRadius="15px" boxShadow="md" textAlign="center">
          <VStack spacing={4}>
            <Avatar size="xl" name={currentUser.nama} />
            <Text fontSize="lg" fontWeight="bold" color={textColor}>
              {currentUser.nama}
            </Text>
            <Text fontSize="md" color={textColor}>
              {currentUser.email}
            </Text>
          </VStack>
        </Card>

        <Card p="20px" borderRadius="15px" boxShadow="md">
          <Text fontSize="lg" fontWeight="bold" mb="10px" color={textColor}>
            👨‍🎓 Total Siswa
          </Text>
          <Text fontSize="2xl" fontWeight="bold" color={textColor}>
            {stats.total_siswa}
          </Text>
        </Card>

        <Card p="20px" borderRadius="15px" boxShadow="md">
          <Text fontSize="lg" fontWeight="bold" mb="10px" color={textColor}>
            📊 Rata-rata Nilai
          </Text>
          <Text fontSize="2xl" fontWeight="bold" color={textColor}>
            {stats.rata_nilai}
          </Text>
        </Card>

        <Card p="20px" borderRadius="15px" boxShadow="md">
          <Text fontSize="lg" fontWeight="bold" mb="10px" color={textColor}>
            📅 Kehadiran Rata-rata
          </Text>
          <Text fontSize="2xl" fontWeight="bold" color={textColor}>
            {stats.rata_kehadiran}%
          </Text>
        </Card>
      </SimpleGrid>

      <Card p="20px" borderRadius="15px" boxShadow="md">
        <Heading size="md" mb="20px" color={textColor}>
          Grafik Nilai Rata-rata Siswa
        </Heading>
        <BarChart
          chartData={[
            {
              name: 'Nilai Rata-rata',
              data: stats.chart_data,
            },
          ]}
          chartOptions={{
            chart: {
              id: 'nilai-ratarata',
              toolbar: { show: false },
            },
            xaxis: {
              categories: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'],
            },
            dataLabels: { enabled: false },
            stroke: { curve: 'smooth' },
            tooltip: { enabled: true },
          }}
        />
      </Card>
    </Box>
  );
};

export default GuruDashboard;
