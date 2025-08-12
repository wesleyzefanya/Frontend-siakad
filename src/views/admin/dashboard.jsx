import React, { useEffect, useState } from 'react';
import {
  Box,
  SimpleGrid,
  useColorModeValue,
  Fade,
  SlideFade,
  Spinner,
  useToast,
  Select,
} from '@chakra-ui/react';
import { MdSchool, MdPeople, MdClass, MdEventAvailable } from 'react-icons/md';
import { motion } from 'framer-motion';
import axios from 'axios';

import AdminDashboardCard from 'components/card/AdminDashboardCard';
import DailyAttendance from 'views/admin/smp/DailyAttendance';
import WeeklyAttendance from 'views/admin/smp/WeeklyAttendance';
import AverageGradePerSubject from 'views/admin/smp/AverageGradePerSubject';
import PerformancePieChart from 'views/admin/smp/PerformancePieChart';
import MiniCalendar from 'components/calendar/MiniCalendar';

const MotionBox = motion(Box);

const DashboardSMP = () => {
  const boxBg = useColorModeValue('white', 'gray.700');
  const toast = useToast();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tahunAjaranList, setTahunAjaranList] = useState([]);
  const [selectedTahunAjaran, setSelectedTahunAjaran] = useState('');

  const fetchTahunAjaran = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:8000/api/admin/tahun-ajaran', {
        headers: { Authorization: `Bearer ${token}` },
      });

      const list = res.data.data || [];
      setTahunAjaranList(list);

      const aktif = list.find((t) => t.aktif === 1);
      setSelectedTahunAjaran(aktif?.id || list[0]?.id || '');
    } catch (err) {
      toast({
        title: 'Gagal mengambil tahun ajaran',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const fetchStats = async () => {
    if (!selectedTahunAjaran) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:8000/api/admin/statistik', {
        headers: { Authorization: `Bearer ${token}` },
        params: { tahun_ajaran_id: selectedTahunAjaran },
      });

      setStats(res.data);
    } catch (err) {
      toast({
        title: 'Gagal memuat statistik',
        description: 'Pastikan API berjalan & parameter valid.',
        status: 'error',
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTahunAjaran();
  }, []);

  useEffect(() => {
    if (selectedTahunAjaran) fetchStats();
  }, [selectedTahunAjaran]);

  const displayValue = (value) =>
    value === null || value === undefined || value === 0 ? 'Belum Ada Data' : value;

  return (
    <Box pt={{ base: '130px', md: '80px', xl: '80px' }} px={{ base: 4, md: 8 }}>
      {/* Dropdown Tahun Ajaran */}
      <Box mb="4" textAlign="right">
        <Select
          value={selectedTahunAjaran}
          onChange={(e) => setSelectedTahunAjaran(e.target.value)}
          maxW="240px"
          ml="auto"
        >
          <option value="">Pilih Tahun Ajaran</option>
          {tahunAjaranList.map((tahun) => (
            <option key={tahun.id} value={tahun.id}>
              {tahun.tahun} {tahun.aktif ? '(Aktif)' : ''}
            </option>
          ))}
        </Select>
      </Box>

      {/* Kartu Statistik */}
      <SlideFade in offsetY="30px">
        <SimpleGrid columns={{ base: 1, sm: 2, md: 2, lg: 4 }} spacing="24px" mb="32px">
          {loading ? (
            <Spinner size="lg" thickness="4px" />
          ) : (
            <>
              <MotionBox whileHover={{ scale: 1.03 }} transition={{ duration: 0.2 }}>
                <AdminDashboardCard
                  icon={<MdSchool size="32px" color="#1D4ED8" />}
                  title="Jumlah Murid"
                  value={displayValue(stats?.jumlah_murid)}
                  bgColor={boxBg}
                  iconBg="#DBEAFE"
                />
              </MotionBox>
              <MotionBox whileHover={{ scale: 1.03 }} transition={{ duration: 0.2 }}>
                <AdminDashboardCard
                  icon={<MdPeople size="32px" color="#9333EA" />}
                  title="Jumlah Guru"
                  value={displayValue(stats?.jumlah_guru)}
                  bgColor={boxBg}
                  iconBg="#EDE9FE"
                />
              </MotionBox>
              <MotionBox whileHover={{ scale: 1.03 }} transition={{ duration: 0.2 }}>
                <AdminDashboardCard
                  icon={<MdClass size="32px" color="#15803D" />}
                  title="Jumlah Kelas"
                  value={displayValue(stats?.jumlah_kelas)}
                  bgColor={boxBg}
                  iconBg="#DCFCE7"
                />
              </MotionBox>
              <MotionBox whileHover={{ scale: 1.03 }} transition={{ duration: 0.2 }}>
                <AdminDashboardCard
                  icon={<MdEventAvailable size="32px" color="#D97706" />}
                  title="Jumlah Ruangan"
                  value={displayValue(stats?.jumlah_ruangan)}
                  bgColor={boxBg}
                  iconBg="#FEF9C3"
                />
              </MotionBox>
            </>
          )}
        </SimpleGrid>
      </SlideFade>

      {/* Kalender, Daily, Weekly (setara 3 kolom) */}
      <Fade in>
        <SimpleGrid columns={{ base: 1, md: 3 }} spacing="24px" mb="32px" align="stretch">
          <MotionBox
            borderRadius="xl"
            boxShadow="lg"
            bg={boxBg}
            p="20px"
            minH="320px"
            display="flex"
            flexDirection="column"
            whileHover={{ y: -4 }}
          >
            <MiniCalendar onDateChange={(date) => console.log('Tanggal:', date)} />
          </MotionBox>

          <MotionBox
            borderRadius="xl"
            boxShadow="lg"
            bg={boxBg}
            p="20px"
            minH="320px"
            whileHover={{ y: -4 }}
          >
            <DailyAttendance tahunAjaranId={selectedTahunAjaran} />
          </MotionBox>

          <MotionBox
            borderRadius="xl"
            boxShadow="lg"
            bg={boxBg}
            p="20px"
            minH="320px"
            whileHover={{ y: -4 }}
          >
            <WeeklyAttendance tahunAjaranId={selectedTahunAjaran} />
          </MotionBox>
        </SimpleGrid>
      </Fade>

      {/* Grafik Akademik */}
      <Fade in>
        <SimpleGrid columns={{ base: 1, md: 2 }} spacing="24px" mb="32px">
          <MotionBox
            borderRadius="xl"
            boxShadow="lg"
            bg={boxBg}
            p="20px"
            minH="320px"
            whileHover={{ y: -4 }}
          >
            <AverageGradePerSubject tahunAjaranId={selectedTahunAjaran} />
          </MotionBox>
          <MotionBox
            borderRadius="xl"
            boxShadow="lg"
            bg={boxBg}
            p="20px"
            minH="320px"
            whileHover={{ y: -4 }}
          >
            <PerformancePieChart tahunAjaranId={selectedTahunAjaran} />
          </MotionBox>
        </SimpleGrid>
      </Fade>
    </Box>
  );
};

export default DashboardSMP;
