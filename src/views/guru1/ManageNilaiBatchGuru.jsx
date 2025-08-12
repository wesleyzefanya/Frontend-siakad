import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Flex,
  Select,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  Input,
  Text,
  useToast,
  Spinner,
} from '@chakra-ui/react';
import axios from 'axios';

const ManageNilaiBatchGuru = () => {
  const [pengajaran, setPengajaran] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [selected, setSelected] = useState({
    kelas_id: '',
    mata_pelajaran_id: '',
    semester: '1',
  });
  const [dataNilai, setDataNilai] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [bobotNilai, setBobotNilai] = useState({
    kuis: 10,
    tugas: 20,
    ulangan: 20,
    uts: 25,
    uas: 25,
  });

  const token = localStorage.getItem('token');
  const toast = useToast();

  const fetchPengajaran = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/auth/guru/pengajaran', {
        params: { semester: selected.semester },
        headers: { Authorization: `Bearer ${token}` },
      });
      setPengajaran(res.data.data);
    } catch {
      toast({ title: 'Gagal memuat daftar pengajaran', status: 'error' });
    }
  };

  const fetchNilai = async () => {
    const { kelas_id, mata_pelajaran_id, semester } = selected;
    if (!kelas_id || !mata_pelajaran_id || !semester) return;
    setIsLoading(true);
    try {
      const res = await axios.get('http://localhost:8000/api/auth/guru/nilai/per-mapel', {
        params: selected,
        headers: { Authorization: `Bearer ${token}` },
      });
      setDataNilai(
        res.data.data.map((siswa) => ({
          siswa_id: siswa.siswa_id,
          nama: siswa.nama,
          kuis: siswa.nilai?.kuis ?? '',
          tugas: siswa.nilai?.tugas ?? '',
          ulangan: siswa.nilai?.ulangan ?? '',
          uts: siswa.nilai?.uts ?? '',
          uas: siswa.nilai?.uas ?? '',
        }))
      );
    } catch {
      toast({ title: 'Gagal mengambil data nilai', status: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPengajaran();
  }, [selected.semester]);

  useEffect(() => {
    if (selected.kelas_id && selected.mata_pelajaran_id && selected.semester) {
      fetchNilai();
    }
  }, [selected.kelas_id, selected.mata_pelajaran_id, selected.semester]);

  const handleChangeNilai = (index, field, value) => {
    if (value === '' || isNaN(value)) {
      value = '';
    } else {
      value = Number(value);
      if (value < 0 || value > 100) {
        toast({
          title: 'Nilai tidak valid',
          description: 'Nilai harus antara 0 hingga 100',
          status: 'warning',
        });
        return;
      }
    }

    setDataNilai((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    );
  };

  const hitungRataRata = (siswa) => {
    const totalBobot = Object.values(bobotNilai).reduce((a, b) => a + Number(b), 0);
    if (totalBobot !== 100) return 'Err';

    let total = 0;
    for (const field in bobotNilai) {
      const nilai = Number(siswa[field]);
      if (!isNaN(nilai)) {
        total += nilai * (bobotNilai[field] / 100);
      }
    }
    return total.toFixed(2);
  };

  const handleSave = async () => {
    const totalBobot = Object.values(bobotNilai).reduce((a, b) => a + Number(b), 0);
    if (totalBobot !== 100) {
      toast({ title: 'Total bobot harus 100%', status: 'warning' });
      return;
    }

    const nilaiKosong = dataNilai.some(siswa =>
      ['kuis', 'tugas', 'ulangan', 'uts', 'uas'].some(field => siswa[field] === '')
    );
    if (nilaiKosong) {
      toast({ title: 'Semua nilai harus diisi sebelum disimpan', status: 'warning' });
      return;
    }

    const selectedPengajaran = pengajaran[selectedIndex];
    if (!selectedPengajaran) {
      toast({ title: 'Pengajaran tidak ditemukan', status: 'error' });
      return;
    }

    try {
      await axios.post(
        'http://localhost:8000/api/auth/guru/nilai/update-batch',
        {
          mengajar_id: selectedPengajaran.id,
          tahun_ajaran_id: selectedPengajaran.tahun_ajaran_id,
          jadwal_pelajaran_id: selectedPengajaran.jadwal_pelajaran_id || null,
          semester: selected.semester,
          data: dataNilai.map((s) => ({
            siswa_id: s.siswa_id,
            kuis: s.kuis || 0,
            tugas: s.tugas || 0,
            ulangan: s.ulangan || 0,
            uts: s.uts || 0,
            uas: s.uas || 0,
          })),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast({ title: 'Nilai berhasil disimpan', status: 'success' });
    } catch (err) {
      toast({
        title: 'Gagal menyimpan nilai',
        description: err.response?.data?.message || 'Terjadi kesalahan',
        status: 'error',
      });
    }
  };

  return (
    <Box p={6}>
      <Text fontSize="2xl" fontWeight="bold" mb={4}>
        Input Nilai Siswa per Mata Pelajaran
      </Text>

      <Flex mb={4} gap={4} flexWrap="wrap" align="center">
        <Select
          value={selected.semester}
          onChange={(e) => setSelected((prev) => ({ ...prev, semester: e.target.value }))}
          maxW="200px"
          bg="white"
          borderRadius="md"
          shadow="sm"
          focusBorderColor="teal.400"
        >
          <option value="1">Semester 1</option>
          <option value="2">Semester 2</option>
        </Select>

        <Select
          placeholder="Pilih Kelas & Mapel"
          onChange={(e) => {
            const idx = Number(e.target.value);
            const opt = pengajaran[idx];
            if (opt) {
              setSelectedIndex(idx);
              setSelected((prev) => ({
                ...prev,
                kelas_id: opt.kelas_id,
                mata_pelajaran_id: opt.mata_pelajaran_id,
              }));
            }
          }}
          maxW="320px"
          bg="white"
          borderRadius="md"
          shadow="sm"
          focusBorderColor="teal.400"
        >
          {pengajaran.map((item, index) => (
            <option key={index} value={index}>
              {item.kelas} - {item.mata_pelajaran} (Smt {item.semester})
            </option>
          ))}
        </Select>

        <Button colorScheme="teal" px={6} borderRadius="md" shadow="sm" onClick={fetchNilai}>
          Tampilkan
        </Button>
      </Flex>

      <Box
        border="1px solid #CBD5E0"
        bg="gray.50"
        p={4}
        borderRadius="md"
        mb={4}
        shadow="sm"
      >
        <Text fontWeight="semibold" mb={2}>Bobot Penilaian (%)</Text>
        <Flex gap={4} flexWrap="wrap">
          {['kuis', 'tugas', 'ulangan', 'uts', 'uas'].map((field) => (
            <Flex key={field} align="center" gap={2}>
              <Text textTransform="capitalize" w="70px">{field}:</Text>
              <Input
                type="number"
                size="sm"
                width="70px"
                value={bobotNilai[field]}
                onChange={(e) =>
                  setBobotNilai((prev) => ({ ...prev, [field]: Number(e.target.value) }))
                }
              />
            </Flex>
          ))}
        </Flex>
        <Text mt={2} fontSize="sm" color={
          Object.values(bobotNilai).reduce((a, b) => a + Number(b), 0) !== 100 ? 'red.500' : 'green.500'
        }>
          Total: {Object.values(bobotNilai).reduce((a, b) => a + Number(b), 0)}%
        </Text>
      </Box>

      {isLoading ? (
        <Flex justify="center" py={10}>
          <Spinner size="lg" />
        </Flex>
      ) : dataNilai.length > 0 ? (
        <>
          <Box overflowX="auto" shadow="sm" borderRadius="md">
            <Table size="sm" bg="white">
              <Thead bg="blue.100">
                <Tr>
                  <Th border="1px solid #E2E8F0">Nama Siswa</Th>
                  {['kuis', 'tugas', 'ulangan', 'uts', 'uas'].map((field) => (
                    <Th key={field} isNumeric border="1px solid #E2E8F0">
                      {field.toUpperCase()}
                    </Th>
                  ))}
                  <Th isNumeric border="1px solid #E2E8F0">RATA-RATA</Th>
                </Tr>
              </Thead>
              <Tbody>
                {dataNilai.map((item, index) => (
                  <Tr
                    key={item.siswa_id}
                    bg={index % 2 === 0 ? 'blue.50' : 'white'}
                    _hover={{ bg: 'blue.100' }}
                  >
                    <Td border="1px solid #EDF2F7" fontWeight="medium">{item.nama}</Td>
                    {['kuis', 'tugas', 'ulangan', 'uts', 'uas'].map((field) => (
                      <Td key={field} isNumeric border="1px solid #EDF2F7">
                        <Input
                          type="number"
                          size="sm"
                          width="60px"
                          variant="filled"
                          bg={item[field] !== '' && Number(item[field]) < 50 ? 'red.100' : 'white'}
                          value={item[field]}
                          onChange={(e) => handleChangeNilai(index, field, e.target.value)}
                        />
                      </Td>
                    ))}
                    <Td
                      isNumeric
                      border="1px solid #EDF2F7"
                      fontWeight="semibold"
                      color={hitungRataRata(item) < 50 ? 'red.500' : 'green.600'}
                    >
                      {hitungRataRata(item)}
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </Box>

          <Button
            mt={6}
            colorScheme="blue"
            px={6}
            py={2}
            borderRadius="md"
            shadow="sm"
            onClick={handleSave}
          >
            Simpan Semua
          </Button>
        </>
      ) : (
        <Text color="gray.500" mt={6}>
          Silakan pilih kelas & mata pelajaran untuk melihat daftar siswa.
        </Text>
      )}
    </Box>
  );
};

export default ManageNilaiBatchGuru;
