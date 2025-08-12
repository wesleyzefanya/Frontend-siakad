import React, { useEffect, useState } from 'react';
import {
  Box,
  SimpleGrid,
  Heading,
  Text,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Progress,
  Flex,
  Icon,
  useColorModeValue,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Spinner,
  Alert,
  AlertIcon,
} from '@chakra-ui/react';
import { MdSchool, MdCheckCircle, MdSchedule } from 'react-icons/md';
import PerformanceBarChart from 'views/siswa/PerformanceBarChart';
import AttendancePieChart from 'views/siswa/AttendancePieChart';
import axios from 'axios';

const DashboardSiswa = () => {
  // Color Mode Hooks (pindah ke atas agar tidak conditional)
  const textColor = useColorModeValue('gray.700', 'white');
  const cardBg = useColorModeValue('white', 'gray.700');
  const iconColor = useColorModeValue('blue.500', 'blue.300');
  const tableHeaderBg = useColorModeValue('gray.200', 'gray.700');
  const pageBg = useColorModeValue('gray.50', 'gray.900');

  const [attendanceData, setAttendanceData] = useState([]);
  const [gradesData, setGradesData] = useState([]);
  const [scheduleData, setScheduleData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const nilaiRes = await axios.get('http://localhost:8000/api/auth/siswa/nilai', {
          headers: { Authorization: `Bearer ${token}` },
        });

        setAttendanceData(nilaiRes.data.presensi || []);
        setGradesData(nilaiRes.data.nilai || []);
        setScheduleData(nilaiRes.data.jadwal || []);
      } catch (err) {
        setError('Gagal mengambil data dari server.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  if (loading) {
    return (
      <Flex justify="center" align="center" minH="100vh">
        <Spinner size="xl" color="blue.500" />
      </Flex>
    );
  }

  if (error) {
    return (
      <Flex justify="center" align="center" minH="100vh">
        <Alert status="error">
          <AlertIcon />
          {error}
        </Alert>
      </Flex>
    );
  }

  // Hitung persentase kehadiran
  const totalDays = attendanceData.length;
  const hadirDays = attendanceData.filter((a) => a.status === 'Hadir').length;
  const attendancePercent = totalDays ? Math.round((hadirDays / totalDays) * 100) : 0;

  return (
    <Box p={6} bg={pageBg} minH="100vh">
      <Heading mb={6} fontWeight="bold" fontSize="2xl" color={textColor}>
        Dashboard Siswa SMP
      </Heading>

      {/* Summary Cards */}
      <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6} mb={8}>
        <Stat bg={cardBg} p={5} borderRadius="md" boxShadow="md">
          <Flex align="center" mb={3}>
            <Icon as={MdSchool} w={8} h={8} color={iconColor} mr={3} />
            <StatLabel fontWeight="bold">Total Mata Pelajaran</StatLabel>
          </Flex>
          <StatNumber fontSize="2xl" fontWeight="extrabold">
            {gradesData.length}
          </StatNumber>
          <StatHelpText>Jumlah mata pelajaran yang diambil</StatHelpText>
        </Stat>

        <Stat bg={cardBg} p={5} borderRadius="md" boxShadow="md">
          <Flex align="center" mb={3}>
            <Icon as={MdCheckCircle} w={8} h={8} color={iconColor} mr={3} />
            <StatLabel fontWeight="bold">Persentase Kehadiran</StatLabel>
          </Flex>
          <StatNumber fontSize="2xl" fontWeight="extrabold">
            {attendancePercent}%
          </StatNumber>
          <Progress value={attendancePercent} size="sm" colorScheme="green" borderRadius="md" />
          <StatHelpText>Kehadiran selama semester ini</StatHelpText>
        </Stat>

        <Stat bg={cardBg} p={5} borderRadius="md" boxShadow="md">
          <Flex align="center" mb={3}>
            <Icon as={MdSchedule} w={8} h={8} color={iconColor} mr={3} />
            <StatLabel fontWeight="bold">Ujian Mendatang</StatLabel>
          </Flex>
          <StatNumber fontSize="2xl" fontWeight="extrabold">
            2
          </StatNumber>
          <StatHelpText>Jumlah ujian yang akan datang</StatHelpText>
        </Stat>
      </SimpleGrid>

      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={8} mb={8}>
        <Box bg={cardBg} p={6} borderRadius="md" boxShadow="md">
          <PerformanceBarChart />
        </Box>

        <Box bg={cardBg} p={6} borderRadius="md" boxShadow="md">
          <Heading size="md" mb={4} fontWeight="semibold" color={textColor}>
            Presensi Terakhir
          </Heading>
          <AttendancePieChart attendanceData={attendanceData} />
        </Box>
      </SimpleGrid>

      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={8}>
        {/* Grades Overview */}
        <Box bg={cardBg} p={6} borderRadius="md" boxShadow="md">
          <Heading size="md" mb={4} fontWeight="semibold" color={textColor}>
            Ringkasan Nilai
          </Heading>
          <Table variant="simple" colorScheme="blue" size="sm">
            <Thead bg={tableHeaderBg}>
              <Tr>
                <Th>Nama Mata Pelajaran</Th>
                <Th>Nilai</Th>
              </Tr>
            </Thead>
            <Tbody>
              {gradesData.map((item, index) => (
                <Tr key={index}>
                  <Td>
                    <Text color={textColor}>{item.mapel}</Text>
                  </Td>
                  <Td>
                    <Text color={textColor}>{item.nilai}</Text>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </Box>

        {/* Schedule Preview */}
        <Box bg={cardBg} p={6} borderRadius="md" boxShadow="md">
          <Heading size="md" mb={4} fontWeight="semibold" color={textColor}>
            Jadwal Pelajaran
          </Heading>
          <Table variant="simple" colorScheme="blue" size="sm">
            <Thead bg={tableHeaderBg}>
              <Tr>
                <Th>Hari</Th>
                <Th>Mata Pelajaran</Th>
                <Th>Waktu</Th>
              </Tr>
            </Thead>
            <Tbody>
              {scheduleData.map((item, index) => (
                <Tr key={index}>
                  <Td>
                    <Text color={textColor}>{item.hari}</Text>
                  </Td>
                  <Td>
                    <Text color={textColor}>{item.mapel}</Text>
                  </Td>
                  <Td>
                    <Text color={textColor}>{item.jam_mulai} - {item.jam_selesai}</Text>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </Box>
      </SimpleGrid>

      {/* Recent Activities Placeholder */}
      <Box mt={8} bg={cardBg} p={6} borderRadius="md" boxShadow="md">
        <Heading size="md" mb={4} fontWeight="semibold" color={textColor}>
          Aktivitas Terbaru
        </Heading>
        <Text color={textColor}>Belum ada aktivitas terbaru.</Text>
      </Box>
    </Box>
  );
};

export default DashboardSiswa;
