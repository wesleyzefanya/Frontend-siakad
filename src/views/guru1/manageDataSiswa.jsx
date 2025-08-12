import React, { useEffect, useState } from 'react';
import {
  Box,
  Flex,
  Text,
  Input,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Spinner,
  Select,
  useColorModeValue,
} from '@chakra-ui/react';

const ManageDataSiswaGuruTable = () => {
  const textColor = useColorModeValue('secondaryGray.900', 'white');
  const [siswaList, setSiswaList] = useState([]);
  const [filteredSiswa, setFilteredSiswa] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedKelas, setSelectedKelas] = useState('');
  const [kelasOptions, setKelasOptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSiswa = async () => {
      const token = localStorage.getItem('token_guru');

      if (!token) {
        console.error('Token guru tidak ditemukan di localStorage');
        setLoading(false);
        return;
      }

      try {
        const res = await fetch('http://localhost:8000/api/auth/guru/siswa-pengajaran', {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
          },
        });

        if (!res.ok) {
          const responseText = await res.text();
          console.error('Gagal ambil data siswa:', res.status, responseText);
          setLoading(false);
          return;
        }

        const data = await res.json();
        const siswaData = data.data || [];

        const kelasSet = new Set(siswaData.map((s) => s.class).filter(Boolean));
        setKelasOptions(Array.from(kelasSet));

        setSiswaList(siswaData);
        setFilteredSiswa(siswaData);
      } catch (err) {
        console.error('Error saat fetch siswa:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSiswa();
  }, []);

  useEffect(() => {
    let filtered = siswaList;

    if (searchTerm) {
      filtered = filtered.filter((siswa) =>
        siswa.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedKelas) {
      filtered = filtered.filter((siswa) => siswa.class === selectedKelas);
    }

    setFilteredSiswa(filtered);
  }, [searchTerm, selectedKelas, siswaList]);

  return (
    <Box pt={{ base: '130px', md: '80px', xl: '80px' }} px="4">
      <Text fontSize="2xl" fontWeight="bold" mb="4" color={textColor}>
        Data Siswa Pengajaran
      </Text>

      <Flex mb="4" gap="4" direction={{ base: 'column', md: 'row' }}>
        <Input
          placeholder="Cari nama siswa..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          maxW="300px"
        />
        <Select
          placeholder="Filter berdasarkan kelas"
          value={selectedKelas}
          onChange={(e) => setSelectedKelas(e.target.value)}
          maxW="250px"
        >
          {kelasOptions.map((kelas, index) => (
            <option key={index} value={kelas}>
              {kelas}
            </option>
          ))}
        </Select>
      </Flex>

      {loading ? (
        <Flex justify="center" align="center" minHeight="200px">
          <Spinner size="lg" />
        </Flex>
      ) : filteredSiswa.length === 0 ? (
        <Text color="gray.500">Tidak ada data siswa ditemukan.</Text>
      ) : (
        <Box overflowX="auto">
          <Table variant="simple">
            <Thead>
              <Tr>
                <Th>No</Th>
                <Th>Nama</Th>
                <Th>Kelas</Th>
                <Th>Alamat</Th>
              </Tr>
            </Thead>
            <Tbody>
              {filteredSiswa.map((siswa, index) => (
                <Tr key={siswa.id}>
                  <Td>{index + 1}</Td>
                  <Td>{siswa.name}</Td>
                  <Td>{siswa.class}</Td>
                  <Td>{siswa.address}</Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </Box>
      )}
    </Box>
  );
};

export default ManageDataSiswaGuruTable;
