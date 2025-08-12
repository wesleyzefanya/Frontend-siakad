import React, { useEffect, useState } from 'react';
import {
  Box, Tabs, TabList, Tab, TabPanels, TabPanel,
  Table, Thead, Tbody, Tr, Th, Td, Text, Badge,
  SimpleGrid, useColorModeValue
} from '@chakra-ui/react';
import axios from 'axios';
import { useAuth } from 'contexts/AuthContext';

const semesters = ['1', '2'];

const getBadgeColor = (predikat) => {
  switch (predikat) {
    case 'A': return 'green';
    case 'B': return 'blue';
    case 'C': return 'orange';
    default: return 'red';
  }
};

const getNilaiHuruf = (nilai) => {
  if (nilai >= 85) return 'A';
  if (nilai >= 75) return 'B';
  if (nilai >= 60) return 'C';
  return 'D';
};

const ViewNilaiSiswa = () => {
  const { currentUser } = useAuth();
  const [nilaiData, setNilaiData] = useState({});

  const cardBg = useColorModeValue('blue.50', 'gray.700');
  const evenRow = useColorModeValue('gray.50', 'gray.600');
  const hoverRow = useColorModeValue('gray.100', 'gray.500');

  useEffect(() => {
    const fetchNilai = async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/auth/siswa/nilai', {
          headers: { Authorization: `Bearer ${currentUser.token}` },
        });
        setNilaiData(res.data);
      } catch (err) {
        console.error('Gagal mengambil data nilai:', err);
      }
    };

    if (currentUser?.token) fetchNilai();
  }, [currentUser]);

  const getSummary = (semester) => {
    const nilai = nilaiData[semester] || [];
    const total = nilai.reduce((acc, cur) => acc + (cur.nilai_akhir ?? 0), 0);
    const count = nilai.length;
    const avg = count ? (total / count).toFixed(2) : 0;
    return { ips: Number(avg), count };
  };

  const ipk = () => {
    const all = Object.values(nilaiData).flat();
    const total = all.reduce((acc, cur) => acc + (cur.nilai_akhir ?? 0), 0);
    const count = all.length;
    return count ? Number((total / count).toFixed(2)) : 0;
  };

  return (
    <Box p={6} bg={useColorModeValue('gray.50', 'gray.800')} minH="100vh">
      <Text fontSize="2xl" fontWeight="bold" mb={4}>Rincian Nilai</Text>

      <Tabs variant="soft-rounded" colorScheme="blue">
        <TabList mb={4}>
          {semesters.map((sem) => <Tab key={sem}>Semester {sem}</Tab>)}
        </TabList>

        <TabPanels>
          {semesters.map((sem) => {
            const summary = getSummary(sem);
            const dataNilai = nilaiData[sem] || [];

            return (
              <TabPanel key={sem} p={0}>
                <SimpleGrid columns={[1, 3]} spacing={4} mb={4}>
                  <Box p={4} bg={cardBg} borderRadius="lg" textAlign="center">
                    <Text fontSize="sm" color="gray.600">IPS (Semester {sem})</Text>
                    <Text fontSize="2xl" fontWeight="bold">{summary.ips}</Text>
                  </Box>
                  <Box p={4} bg={cardBg} borderRadius="lg" textAlign="center">
                    <Text fontSize="sm" color="gray.600">IPK</Text>
                    <Text fontSize="2xl" fontWeight="bold">{ipk()}</Text>
                  </Box>
                  <Box p={4} bg={cardBg} borderRadius="lg" textAlign="center">
                    <Text fontSize="sm" color="gray.600">Jumlah Mapel</Text>
                    <Text fontSize="2xl" fontWeight="bold">{summary.count}</Text>
                  </Box>
                </SimpleGrid>

                <Box overflowX="auto">
                  <Table size="sm" variant="simple">
                    <Thead bg={cardBg}>
                      <Tr>
                        <Th>#</Th>
                        <Th>Matakuliah</Th>
                        <Th isNumeric>Kuis</Th>
                        <Th isNumeric>Tugas</Th>
                        <Th isNumeric>Ulangan</Th>
                        <Th isNumeric>UTS</Th>
                        <Th isNumeric>UAS</Th>
                        <Th isNumeric>Nilai Akhir</Th>
                        <Th isNumeric>Nilai Huruf</Th>
                      </Tr>
                    </Thead>
                    <Tbody>
                      {dataNilai.map((item, i) => {
                        const akhir = item.nilai_akhir ?? 0;
                        const huruf = getNilaiHuruf(akhir);
                        return (
                          <Tr key={i} bg={i % 2 === 0 ? evenRow : undefined} _hover={{ bg: hoverRow }}>
                            <Td>{i + 1}</Td>
                            <Td fontWeight="semibold">{item.nama_mapel}</Td>
                            <Td isNumeric>{item.kuis ?? '-'}</Td>
                            <Td isNumeric>{item.tugas ?? '-'}</Td>
                            <Td isNumeric>{item.ulangan ?? '-'}</Td>
                            <Td isNumeric>{item.uts ?? '-'}</Td>
                            <Td isNumeric>{item.uas ?? '-'}</Td>
                            <Td isNumeric fontWeight="bold" color={akhir < 60 ? 'red.500' : 'green.600'}>
                              {akhir}
                            </Td>
                            <Td isNumeric>
                              <Badge colorScheme={getBadgeColor(huruf)}>{huruf}</Badge>
                            </Td>
                          </Tr>
                        );
                      })}
                    </Tbody>
                  </Table>
                </Box>
              </TabPanel>
            );
          })}
        </TabPanels>
      </Tabs>
    </Box>
  );
};

export default ViewNilaiSiswa;
