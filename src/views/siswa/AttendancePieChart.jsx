import React, { useEffect, useState } from 'react';
import PieChart from 'components/charts/PieChart';
import axios from 'axios';
import { useAuth } from 'contexts/AuthContext';
import { Box, Heading, Spinner, Text, useColorModeValue } from '@chakra-ui/react';

const AttendancePieChart = () => {
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  const labelColor = useColorModeValue('gray.700', 'gray.200');

  useEffect(() => {
    const fetchPresensi = async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/auth/siswa/presensi', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setAttendanceData(res.data);
      } catch (err) {
        console.error('Gagal ambil data presensi:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPresensi();
  }, [token]);

  const statusCounts = attendanceData.reduce(
    (acc, curr) => {
      acc[curr.status] = (acc[curr.status] || 0) + 1;
      return acc;
    },
    { Hadir: 0, Sakit: 0, Izin: 0, Alpa: 0 }
  );

  const total = Object.values(statusCounts).reduce((a, b) => a + b, 0);

  const chartData = [statusCounts.Hadir, statusCounts.Sakit, statusCounts.Izin, statusCounts.Alpa];

  const chartOptions = {
    labels: ['Hadir', 'Sakit', 'Izin', 'Alpa'],
    colors: ['#4CAF50', '#FF9800', '#2196F3', '#F44336'],
    legend: {
      position: 'bottom',
      labels: {
        colors: labelColor,
      },
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            width: 300,
          },
        },
      },
    ],
  };

  if (loading) {
    return (
      <Box textAlign="center" py={10}>
        <Spinner size="lg" />
        <Heading size="sm" mt={4}>Memuat data presensi...</Heading>
      </Box>
    );
  }

  if (total === 0) {
    return (
      <Box textAlign="center" py={10}>
        <Heading size="sm">Belum ada data presensi tersedia</Heading>
      </Box>
    );
  }

  return (
    <Box>
      <PieChart chartData={chartData} chartOptions={chartOptions} width="100%" height="300px" />
    </Box>
  );
};

export default AttendancePieChart;
