import React, { useEffect, useState } from 'react';
import {
  Box, Flex, Table, Tbody, Td, Text, Th, Thead, Tr,
  useToast, Spinner, Select, Input, Icon, Heading,
} from '@chakra-ui/react';
import { SearchIcon } from '@chakra-ui/icons';
import axios from 'axios';

const LihatNilaiGuru = () => {
  const [data, setData] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [kelasList, setKelasList] = useState([]);
  const [semester, setSemester] = useState('');
  const [kelas, setKelas] = useState('');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    applyFilter();
  }, [semester, kelas, search, data]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get('http://localhost:8000/api/auth/guru/nilai', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const rawData = res.data.data;
      setData(rawData);

      const kelasSet = new Set(rawData.map(d => d.kelas));
      setKelasList([...kelasSet]);
    } catch (error) {
      toast({ title: 'Gagal mengambil data nilai', status: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilter = () => {
    let filteredData = [...data];
    if (semester) filteredData = filteredData.filter(d => d.semester == semester);
    if (kelas) filteredData = filteredData.filter(d => d.kelas === kelas);
    if (search) filteredData = filteredData.filter(d =>
      d.student_name.toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(filteredData);
  };

  const getTotalNilai = (item) => {
    const total = ['kuis', 'tugas', 'ulangan', 'uts', 'uas']
      .reduce((acc, key) => acc + Number(item[key] || 0), 0);
    return (total / 5).toFixed(2);
  };

  const groupByKelasSemester = () => {
    return filtered.reduce((acc, item) => {
      const key = `${item.kelas ?? 'Kelas'}__${item.semester}`;
      if (!acc[key]) acc[key] = [];
      acc[key].push(item);
      return acc;
    }, {});
  };

  return (
    <Box p={6} bg="gray.50" minH="100vh">
      <Heading fontSize="2xl" mb={6}>📋 Lihat Nilai Siswa</Heading>

      <Flex mb={4} gap={4} flexWrap="wrap">
        <Select
          placeholder="Filter Semester"
          maxW="200px"
          value={semester}
          onChange={(e) => setSemester(e.target.value)}
        >
          <option value="1">Semester 1</option>
          <option value="2">Semester 2</option>
        </Select>

        <Select
          placeholder="Filter Kelas"
          maxW="200px"
          value={kelas}
          onChange={(e) => setKelas(e.target.value)}
        >
          {kelasList.map((kls, idx) => (
            <option key={idx} value={kls}>{kls}</option>
          ))}
        </Select>

        <Flex align="center" maxW="300px" flex={1}>
          <Icon as={SearchIcon} mr={2} />
          <Input
            placeholder="Cari nama siswa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </Flex>
      </Flex>

      {isLoading ? (
        <Flex justify="center" align="center" py={10}>
          <Spinner size="lg" />
        </Flex>
      ) : filtered.length === 0 ? (
        <Text mt={4}>Tidak ada data nilai yang cocok.</Text>
      ) : (
        Object.entries(groupByKelasSemester())
          .sort(([a], [b]) => {
            const [kelasA, semA] = a.split('__');
            const [kelasB, semB] = b.split('__');
            const cmp = kelasA.localeCompare(kelasB, 'id', { numeric: true });
            return cmp !== 0 ? cmp : semA - semB;
          })
          .map(([key, items]) => {
            const [kelas, semester] = key.split('__');
            return (
              <Box
                key={key}
                borderRadius="lg"
                boxShadow="sm"
                p={6}
                bg="white"
                mb={6}
              >
                <Text fontSize="lg" fontWeight="bold" mb={4} color="blue.600">
                  📘 Kelas {kelas} — Semester {semester}
                </Text>

                <Table variant="simple" size="sm">
                  <Thead bg="gray.100">
                    <Tr>
                      <Th>Nama Siswa</Th>
                      <Th>Mata Pelajaran</Th>
                      <Th isNumeric>Kuis</Th>
                      <Th isNumeric>Tugas</Th>
                      <Th isNumeric>Ulangan</Th>
                      <Th isNumeric>UTS</Th>
                      <Th isNumeric>UAS</Th>
                      <Th isNumeric>Rata-rata</Th>
                      <Th>Status</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {items.map((item) => {
                      const total = getTotalNilai(item);
                      const isLulus = total >= 75;
                      return (
                        <Tr key={item.id}>
                          <Td>{item.student_name}</Td>
                          <Td>{item.mata_pelajaran}</Td>
                          <Td isNumeric>{item.kuis}</Td>
                          <Td isNumeric>{item.tugas}</Td>
                          <Td isNumeric>{item.ulangan}</Td>
                          <Td isNumeric>{item.uts}</Td>
                          <Td isNumeric>{item.uas}</Td>
                          <Td isNumeric fontWeight="bold" color={isLulus ? 'green.500' : 'red.500'}>
                            {total}
                          </Td>
                          <Td>
                            <Text color={isLulus ? 'green.500' : 'red.500'}>
                              {isLulus ? 'Lulus' : 'Tidak Lulus'}
                            </Text>
                          </Td>
                        </Tr>
                      );
                    })}
                  </Tbody>
                </Table>
              </Box>
            );
          })
      )}
    </Box>
  );
};

export default LihatNilaiGuru;
