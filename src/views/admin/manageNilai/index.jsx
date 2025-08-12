import React, { useEffect, useState } from 'react';
import {
  Box,
  Flex,
  Input,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Select,
  Spinner,
  Text,
} from '@chakra-ui/react';
import axios from '../../../lib/axios';

export default function ManageNilai() {
  const [nilai, setNilai] = useState([]);
  const [kelasList, setKelasList] = useState([]);
  const [selectedKelas, setSelectedKelas] = useState('');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Ambil daftar kelas
  const fetchKelas = async () => {
    try {
      const res = await axios.get('/admin/kelas');
      setKelasList(res.data.data || []);
    } catch (error) {
      console.error('Gagal mengambil data kelas:', error);
    }
  };

  // Ambil data nilai
  const fetchNilai = async () => {
    try {
      setIsLoading(true);
      const res = await axios.get('/admin/nilai');
      const data = Array.isArray(res.data) ? res.data : res.data.data || [];
      setNilai(data);
    } catch (error) {
      console.error('Gagal mengambil data nilai:', error);
      setNilai([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchKelas();
    fetchNilai();
  }, []);

  // Filter data
  const filteredNilai = nilai.filter((item) => {
    const byKelas = selectedKelas ? item.kelas === selectedKelas : true;
    const byNama = item.siswa_nama?.toLowerCase().includes(search.toLowerCase());
    return byKelas && byNama;
  });

  return (
    <Box p={5}>
      <Flex justify="space-between" align="center" mb={4}>
        <Text fontSize="xl" fontWeight="bold">
          Data Nilai Siswa
        </Text>
      </Flex>

      <Flex gap={4} mb={6} flexWrap="wrap">
        <Select
          placeholder="Filter berdasarkan kelas"
          value={selectedKelas}
          onChange={(e) => setSelectedKelas(e.target.value)}
          width="220px"
        >
          {kelasList.map((kelas) => (
            <option key={kelas.id} value={kelas.nama_kelas}>
              {kelas.nama_kelas}
            </option>
          ))}
        </Select>

        <Input
          placeholder="Cari nama siswa"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          width="300px"
        />
      </Flex>

      {isLoading ? (
        <Flex justify="center" mt={10}>
          <Spinner size="lg" />
        </Flex>
      ) : (
        <Table variant="simple" size="md">
          <Thead bg="gray.100">
            <Tr>
              <Th>No</Th>
              <Th>Nama Siswa</Th>
              <Th>Kelas</Th>
              <Th>Mata Pelajaran</Th>
              <Th>Semester</Th>
              <Th>Tahun Ajaran</Th>
              <Th>Kuis</Th>
              <Th>Tugas</Th>
              <Th>Ulangan</Th>
              <Th>UTS</Th>
              <Th>UAS</Th>
              <Th>Nilai Akhir</Th>
            </Tr>
          </Thead>
          <Tbody>
            {filteredNilai.length === 0 ? (
              <Tr>
                <Td colSpan={12} textAlign="center">
                  Tidak ada data nilai ditemukan.
                </Td>
              </Tr>
            ) : (
              filteredNilai.map((item, index) => (
                <Tr key={item.id}>
                  <Td>{index + 1}</Td>
                  <Td>{item.siswa_nama || '-'}</Td>
                  <Td>{item.kelas || '-'}</Td>
                  <Td>{item.mata_pelajaran || '-'}</Td>
                  <Td>{item.semester || '-'}</Td>
                  <Td>{item.tahun_ajaran || '-'}</Td>
                  <Td>{item.kuis ?? '-'}</Td>
                  <Td>{item.tugas ?? '-'}</Td>
                  <Td>{item.ulangan ?? '-'}</Td>
                  <Td>{item.uts ?? '-'}</Td>
                  <Td>{item.uas ?? '-'}</Td>
                  <Td>{item.nilai_akhir ?? '-'}</Td>
                </Tr>
              ))
            )}
          </Tbody>
        </Table>
      )}
    </Box>
  );
}
