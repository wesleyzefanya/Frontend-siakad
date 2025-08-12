// Import bagian atas tidak berubah
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Box, SimpleGrid, Heading, Text, Avatar, VStack, Spinner, Center, useToast,
  Table, Thead, Tbody, Tr, Th, Td, useColorModeValue, Select
} from '@chakra-ui/react';
import Card from 'components/card/Card';
import DonutChart from 'components/charts/DonutChart';
import BarChart from 'components/charts/BarChart';
import { useAuth } from 'contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import moment from 'moment';
import ReminderPenilaian from './ReminderPenilaian';
import DashboardJadwalGuru from './DashboardJadwalGuru';
import MiniCalendar from 'components/calendar/MiniCalendar';

const transformBarChartData = (apiData) => ({
  series: apiData.datasets.map((ds) => ({
    name: ds.label,
    data: ds.data.map(Number),
  })),
  options: {
    chart: { type: 'bar', stacked: true, toolbar: { show: false } },
    xaxis: { categories: apiData.labels, labels: { rotate: -45 } },
    yaxis: { title: { text: 'Jumlah' } },
    legend: { position: 'top', horizontalAlign: 'left' },
    fill: { opacity: 1 },
    colors: apiData.datasets.map(ds => ds.backgroundColor),
  },
});

const transformDonutChartData = (apiData) => ({
  labels: apiData.labels,
  datasets: apiData.datasets.map(ds => ({
    label: ds.label,
    data: ds.data.map(Number),
    backgroundColor: ds.backgroundColor,
  }))
});

const Guru1Dashboard = () => {
  const textColor = useColorModeValue('gray.700', 'white');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const tableHeaderBg = useColorModeValue('gray.100', 'gray.700');
  const rowHoverBg = useColorModeValue('gray.50', 'gray.700');

  const { currentUser, isAuthLoading } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loginLogs, setLoginLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [kehadiranData, setKehadiranData] = useState(null);
  const [nilaiDistribusi, setNilaiDistribusi] = useState(null);
  const [range, setRange] = useState('total');
  const [kelasOptions, setKelasOptions] = useState([]);
  const [selectedKelas, setSelectedKelas] = useState('');
  const [loadingKelas, setLoadingKelas] = useState(true);

  useEffect(() => {
    if (!isAuthLoading && (!currentUser || currentUser.role !== 'guru')) {
      navigate('/auth/sign-in');
    }
  }, [currentUser, isAuthLoading, navigate]);

  const fetchKelasOptions = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/auth/guru/kelas', {
        headers: { Authorization: `Bearer ${currentUser?.token}` },
      });
      setKelasOptions(res.data.data ?? []);
    } catch (error) {
      toast({
        title: 'Gagal memuat data kelas.',
        description: 'Silakan coba beberapa saat lagi.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoadingKelas(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/auth/guru/dashboard-stats', {
        headers: { Authorization: `Bearer ${currentUser?.token}` },
      });
      setStats(res.data);
    } catch (error) {
      if (error.response?.status === 401) navigate('/auth/sign-in');
      toast({
        title: 'Gagal memuat data dashboard.',
        description: 'Periksa koneksi Anda atau coba beberapa saat lagi.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchCharts = async () => {
    try {
      const headers = { Authorization: `Bearer ${currentUser?.token}` };
      
      const params = new URLSearchParams({ range });
      if (selectedKelas) params.append('kelas_id', selectedKelas);

      const kehadiranRes = await axios.get(
        `http://localhost:8000/api/auth/guru/dashboard/kehadiran?${params.toString()}`,
        { headers }
      );

      const nilaiParams = new URLSearchParams();
      if (selectedKelas) nilaiParams.append('kelas_id', selectedKelas);

      const nilaiRes = await axios.get(
        `http://localhost:8000/api/auth/guru/dashboard/grade-distribusi?${nilaiParams.toString()}`,
        { headers }
      );

      const raw = kehadiranRes.data;
      setKehadiranData(range === 'total' ? raw : transformBarChartData(raw));
      setNilaiDistribusi(transformDonutChartData(nilaiRes.data));
    } catch (error) {
      console.error('Gagal mengambil data chart:', error);
    }
  };

  const fetchLogs = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/auth/guru/user-logins/me', {
        headers: { Authorization: `Bearer ${currentUser?.token}` },
      });
      setLoginLogs(res.data.data?.slice(0, 5) || []);
    } catch (error) {
      console.error('Gagal mengambil riwayat login:', error);
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    if (currentUser?.token) {
      fetchKelasOptions();
      fetchStats();
      fetchCharts();
      fetchLogs();
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser?.token) {
      fetchCharts();
    }
  }, [range, selectedKelas]);

  if (isAuthLoading || loadingStats) {
    return (
      <Center minH="70vh">
        <Spinner size="xl" color="blue.500" />
      </Center>
    );
  }

  if (!stats) {
    return (
      <Center minH="70vh">
        <Text color="red.500">Data dashboard tidak tersedia.</Text>
      </Center>
    );
  }

  return (
    <Box p="6">
      <Heading mb="6">Dashboard Guru</Heading>

      <SimpleGrid columns={{ base: 1, md: 4 }} spacing="24px" mb="40px">
        <Card p="20px" textAlign="center">
          <VStack spacing={4}>
            <Avatar size="xl" name={currentUser?.nama} src={currentUser?.foto_url || ''} />
            <Text fontSize="lg" fontWeight="bold" color={textColor}>{currentUser?.nama}</Text>
            <Text fontSize="md" color={textColor}>{currentUser?.email}</Text>
          </VStack>
        </Card>
        <Card p="20px">
          <Text fontSize="lg" fontWeight="bold" mb="6px" color={textColor}>Total Siswa</Text>
          <Text fontSize="2xl" fontWeight="bold" color={textColor}>{stats.total_siswa ?? '-'}</Text>
          <Text fontSize="sm" color="gray.500" mt="4px">Jumlah total siswa yang Anda bimbing tahun ini</Text>
        </Card>
        <Card p="20px">
          <Text fontSize="lg" fontWeight="bold" mb="6px" color={textColor}>Rata-rata Nilai</Text>
          <Text fontSize="2xl" fontWeight="bold" color={textColor}>{stats.rata_nilai ?? '-'}</Text>
          <Text fontSize="sm" color="gray.500" mt="4px">Nilai rata-rata seluruh siswa pada mata pelajaran Anda</Text>
        </Card>
        <Card p="20px">
          <Text fontSize="lg" fontWeight="bold" mb="6px" color={textColor}>Rata-rata Kehadiran</Text>
          <Text fontSize="2xl" fontWeight="bold" color={textColor}>{stats.rata_kehadiran ? `${stats.rata_kehadiran}%` : '-'}</Text>
          <Text fontSize="sm" color="gray.500" mt="4px">Persentase rata-rata kehadiran siswa dalam kelas Anda</Text>
        </Card>
      </SimpleGrid>

      <SimpleGrid columns={{ base: 1, md: 3 }} spacing="24px" mb="40px">
        <Card p="20px">
          <Heading size="md" mb="4" color={textColor}>Distribusi Kehadiran Siswa</Heading>
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} mb={4}>
            <Select value={selectedKelas} onChange={(e) => setSelectedKelas(e.target.value)}>
              <option value="">Semua Kelas</option>
              {kelasOptions.map((kelas) => (
                <option key={kelas.id} value={kelas.id}>{kelas.nama}</option>
              ))}
            </Select>
            <Select value={range} onChange={(e) => setRange(e.target.value)}>
              <option value="total">Total</option>
              <option value="harian">Harian</option>
              <option value="mingguan">Mingguan</option>
              <option value="bulanan">Bulanan</option>
            </Select>
          </SimpleGrid>
          {kehadiranData ? (
            range === 'total' ? (
              <DonutChart chartData={kehadiranData} chartOptions={{}} />
            ) : (
              <BarChart chartData={kehadiranData.series} chartOptions={kehadiranData.options} />
            )
          ) : (
            <Center py="10"><Spinner /><Text mt="2" color="gray.400">Memuat data kehadiran...</Text></Center>
          )}
        </Card>
        <Card p="20px">
          <Heading size="md" mb="20px" color={textColor}>Distribusi Nilai Siswa</Heading>
          {nilaiDistribusi ? (
            <DonutChart chartData={nilaiDistribusi} chartOptions={{}} />
          ) : (
            <Center py="10"><Spinner /><Text mt="2" color="gray.400">Memuat data nilai...</Text></Center>
          )}
        </Card>
        <Card p="20px">
          <Heading size="md" mb="20px" color={textColor}>Kalender Mini</Heading>
          <MiniCalendar />
        </Card>
      </SimpleGrid>

      <SimpleGrid columns={{ base: 1, md: 2 }} spacing="24px" mb="40px">
        <Card p="20px"><ReminderPenilaian token={currentUser?.token} /></Card>
        <Card p="20px"><DashboardJadwalGuru token={currentUser?.token} /></Card>
      </SimpleGrid>

      <Card p="20px">
        <Heading size="md" mb="20px" color={textColor}>Riwayat Login Terakhir</Heading>
        {loadingLogs ? (
          <Center py="10"><Spinner /></Center>
        ) : loginLogs.length === 0 ? (
          <Text color="gray.500">Belum ada riwayat login.</Text>
        ) : (
          <Box overflowX="auto" border="1px solid" borderColor={borderColor} borderRadius="md">
            <Table variant="simple" size="sm">
              <Thead bg={tableHeaderBg}>
                <Tr>
                  <Th textAlign="center">Login</Th>
                  <Th textAlign="center">Logout</Th>
                  <Th textAlign="center">IP</Th>
                  <Th textAlign="center">User Agent</Th>
                </Tr>
              </Thead>
              <Tbody>
                {loginLogs.map((log) => (
                  <Tr key={log.id} _hover={{ bg: rowHoverBg }}>
                    <Td textAlign="center">{log.login_at ? moment(log.login_at).format('DD/MM/YYYY HH:mm') : '-'}</Td>
                    <Td textAlign="center">{log.logout_at ? moment(log.logout_at).format('DD/MM/YYYY HH:mm') : (<Text fontStyle="italic" color="gray.400">Belum Logout</Text>)}</Td>
                    <Td textAlign="center">{log.ip_address ?? '-'}</Td>
                    <Td maxW="300px" isTruncated title={log.user_agent}><Text fontSize="xs" noOfLines={1}>{log.user_agent || '-'}</Text></Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </Box>
        )}
      </Card>
    </Box>
  );
};

export default Guru1Dashboard;
