import React, { useEffect, useState } from 'react';
import {
  Box,
  Text,
  VStack,
  HStack,
  Icon,
  Spinner,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  useColorModeValue,
  Center,
  Divider,
} from '@chakra-ui/react';
import { MdSchedule, MdClass, MdLocationOn, MdBook } from 'react-icons/md';
import axios from 'axios';

// Hanya Senin sampai Jumat
const hariList = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];

const DashboardJadwalGuruTabs = ({ token }) => {
  const [jadwalData, setJadwalData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [defaultTabIndex, setDefaultTabIndex] = useState(0);
  const textColor = useColorModeValue('gray.700', 'white');
  const cardBg = useColorModeValue('gray.50', 'gray.800');

  useEffect(() => {
    const hariSekarang = new Date().getDay(); // 0 = Minggu, 1 = Senin, ..., 6 = Sabtu
    const index = hariSekarang >= 1 && hariSekarang <= 5 ? hariSekarang - 1 : 0;
    setDefaultTabIndex(index);
  }, []);

  useEffect(() => {
    const fetchJadwal = async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/auth/guru/jadwal-pelajaran', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setJadwalData(res.data.data || []);
      } catch (error) {
        console.error('Gagal mengambil jadwal:', error);
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchJadwal();
  }, [token]);

  const renderJadwal = (hari) => {
    const filtered = jadwalData
      .filter((item) => item.hari.toLowerCase() === hari.toLowerCase())
      .sort((a, b) => a.jam_mulai.localeCompare(b.jam_mulai));

    if (filtered.length === 0) {
      return <Text color="gray.500">Tidak ada jadwal pada hari {hari}.</Text>;
    }

    return (
      <VStack spacing={4} align="stretch">
        {filtered.map((jadwal) => (
          <Box
            key={jadwal.id}
            bg={cardBg}
            p="4"
            borderRadius="lg"
            boxShadow="md"
            borderLeft="6px solid"
            borderColor="blue.400"
          >
            <HStack justify="space-between" mb={2}>
              <HStack>
                <Icon as={MdSchedule} color="blue.500" />
                <Text fontWeight="semibold" fontSize="md">
                  {jadwal.jam_mulai} - {jadwal.jam_selesai}
                </Text>
              </HStack>
              <Text fontSize="sm" color="gray.500">
                Semester {jadwal.mengajar.semester}
              </Text>
            </HStack>

            <Divider mb={2} />

            <VStack align="start" spacing={1}>
              <HStack>
                <Icon as={MdBook} color="teal.500" />
                <Text fontWeight="medium">{jadwal.mengajar.mata_pelajaran.nama}</Text>
              </HStack>

              <HStack>
                <Icon as={MdClass} color="purple.500" />
                <Text>Kelas {jadwal.mengajar.kelas.nama_kelas}</Text>
              </HStack>

              <HStack>
                <Icon as={MdLocationOn} color="orange.500" />
                <Text>
                  {jadwal.ruangan.nama} ({jadwal.ruangan.lokasi})
                </Text>
              </HStack>
            </VStack>
          </Box>
        ))}
      </VStack>
    );
  };

  return (
    <Box mt="40px">
      <Text fontSize="xl" fontWeight="bold" mb="4" color={textColor}>
        Jadwal Mengajar Mingguan
      </Text>

      {loading ? (
        <Center minH="100px">
          <Spinner color="blue.500" />
        </Center>
      ) : (
        <Tabs isFitted variant="enclosed" colorScheme="blue" defaultIndex={defaultTabIndex}>
          <TabList mb="1em">
            {hariList.map((hari) => (
              <Tab key={hari}>{hari}</Tab>
            ))}
          </TabList>
          <TabPanels>
            {hariList.map((hari) => (
              <TabPanel key={hari}>{renderJadwal(hari)}</TabPanel>
            ))}
          </TabPanels>
        </Tabs>
      )}
    </Box>
  );
};

export default DashboardJadwalGuruTabs;
