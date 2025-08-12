import React, { useState, useEffect } from 'react';
import {
  Box, Button, Flex, FormControl, FormLabel, Input, Select, Table,
  Tbody, Td, Text, Th, Thead, Tr, Textarea, useColorModeValue,
  Badge, IconButton, useToast, Spinner
} from '@chakra-ui/react';
import { MdCheckCircle, MdCancel } from 'react-icons/md';
import axios from 'axios';

const ManagePresensi = () => {
  const [formData, setFormData] = useState({
    tanggal: '',
    kelas: '',
    jadwal_pelajaran_id: '',
    semester: '',
    keterangan: '',
  });
  const [pertemuanKe, setPertemuanKe] = useState('');
  const [jadwalList, setJadwalList] = useState([]);
  const [students, setStudents] = useState([]);
  const [loadingSiswa, setLoadingSiswa] = useState(false);
  const [lastSavedPresensi, setLastSavedPresensi] = useState(null);
  const toast = useToast();

  const textColor = useColorModeValue('secondaryGray.900', 'white');
  const borderColor = useColorModeValue('gray.200', 'whiteAlpha.100');

  useEffect(() => {
    axios.get('http://localhost:8000/api/auth/guru/jadwal-pelajaran', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })
      .then(res => {
        setJadwalList(res.data.data || []);
      })
      .catch(err => {
        console.error(err);
        toast({ title: 'Gagal memuat jadwal.', status: 'error' });
      });
  }, [toast]);

  useEffect(() => {
    if (formData.kelas) {
      setLoadingSiswa(true);
      axios.get('http://localhost:8000/api/auth/guru/siswas', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        params: { kelas_id: formData.kelas },
      })
        .then(res => {
          const siswaList = res.data.data.map(s => ({
            id: s.id,
            name: s.nama,
            nis: s.nis,
            status: 'hadir',
          }));
          setStudents(siswaList);
        })
        .catch(() => toast({ title: 'Gagal memuat siswa.', status: 'error' }))
        .finally(() => setLoadingSiswa(false));
    } else {
      setStudents([]);
    }
  }, [formData.kelas, toast]);

  const handleInputChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const toggleStatus = id => {
    setStudents(prev =>
      prev.map(s =>
        s.id === id
          ? {
              ...s,
              status:
                s.status === 'hadir'
                  ? 'alpha'
                  : s.status === 'alpha'
                  ? 'izin'
                  : 'hadir',
            }
          : s
      )
    );
  };

  const handleSave = () => {
    if (!formData.tanggal || !formData.kelas || !formData.jadwal_pelajaran_id || !formData.semester || !pertemuanKe) {
      toast({ title: 'Isi semua data wajib termasuk Semester dan Pertemuan ke.', status: 'warning' });
      return;
    }

    if (students.length === 0) {
      toast({ title: 'Tidak ada siswa untuk disimpan.', status: 'warning' });
      return;
    }

    const payload = {
      tanggal: formData.tanggal,
      jadwal_pelajaran_id: formData.jadwal_pelajaran_id,
      semester: parseInt(formData.semester),
      pertemuan_ke: parseInt(pertemuanKe),
      keterangan: formData.keterangan,
      presensis: students.map(s => ({
        siswa_id: s.id,
        status: s.status,
      })),
    };

    axios.post('http://localhost:8000/api/auth/guru/presensi', payload, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })
      .then(() => {
        toast({ title: 'Presensi berhasil disimpan.', status: 'success' });
        setLastSavedPresensi({
          tanggal: formData.tanggal,
          semester: parseInt(formData.semester),
          pertemuan_ke: parseInt(pertemuanKe),
          keterangan: formData.keterangan,
          siswa: students.map(s => ({
            id: s.id,
            nis: s.nis,
            name: s.name,
            status: s.status
          })),
        });
        setPertemuanKe('');
      })
      .catch(err => {
        toast({
          title: err.response?.data?.message || 'Gagal menyimpan presensi.',
          status: 'error',
        });
        console.error(err);
      });
  };

  const uniqueKelas = [
    ...new Map(
      jadwalList.map(j => [
        j.mengajar.kelas.id,
        {
          id: j.mengajar.kelas.id,
          nama: j.mengajar.kelas.nama_kelas,
        },
      ])
    ).values(),
  ];

  return (
    <Box pt={{ base: '130px', md: '80px', xl: '80px' }} px="4">
      <Box bg="white" p="6" borderRadius="md" boxShadow="md">
        <Text fontSize="22px" fontWeight="700" mb="6" color={textColor}>
          Kelola Presensi Siswa
        </Text>
        <Flex gap="6" flexWrap="wrap">
          <Box flex="1" minW="300px" maxW="400px" p="4" borderWidth="1px" borderRadius="md" borderColor={borderColor}>
            <Text fontWeight="600" mb="4">Form Presensi</Text>

            <FormControl mb="3">
              <FormLabel>Tanggal</FormLabel>
              <Input type="date" name="tanggal" value={formData.tanggal} onChange={handleInputChange} />
            </FormControl>

            <FormControl mb="3">
              <FormLabel>Kelas</FormLabel>
              <Select name="kelas" value={formData.kelas} onChange={handleInputChange} placeholder="Pilih Kelas">
                {uniqueKelas.map(k => (
                  <option key={k.id} value={k.id}>{k.nama}</option>
                ))}
              </Select>
            </FormControl>

            <FormControl mb="3">
              <FormLabel>Jadwal Pelajaran</FormLabel>
              <Select
                name="jadwal_pelajaran_id"
                value={formData.jadwal_pelajaran_id}
                onChange={handleInputChange}
                placeholder={formData.kelas ? 'Pilih Jadwal' : 'Pilih Kelas dulu'}
                isDisabled={!formData.kelas}
              >
                {jadwalList
                  .filter(j => j?.mengajar?.kelas?.id === Number(formData.kelas))
                  .map(j => (
                    <option key={j.id} value={j.id}>
                      {j?.mengajar?.mata_pelajaran?.nama || '-'} | {j.hari}, {j.jam_mulai} - {j.jam_selesai}
                    </option>
                  ))}
              </Select>
            </FormControl>

            <FormControl mb="3">
              <FormLabel>Semester</FormLabel>
              <Select
                name="semester"
                value={formData.semester}
                onChange={handleInputChange}
                placeholder="Pilih Semester"
              >
                <option value="1">Semester 1</option>
                <option value="2">Semester 2</option>
              </Select>
            </FormControl>

            <FormControl mb="3">
              <FormLabel>Pertemuan ke</FormLabel>
              <Select
                placeholder="Pilih Pertemuan"
                value={pertemuanKe}
                onChange={(e) => setPertemuanKe(e.target.value)}
              >
                {[...Array(30)].map((_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </Select>
            </FormControl>

            <FormControl mb="3">
              <FormLabel>Keterangan</FormLabel>
              <Textarea
                name="keterangan"
                value={formData.keterangan}
                onChange={handleInputChange}
                placeholder="Keterangan tambahan (opsional)"
              />
            </FormControl>

            <Button colorScheme="blue" onClick={handleSave} mt="4" width="100%">
              Simpan Presensi
            </Button>
          </Box>

          <Box flex="2" minW="300px" p="4" borderWidth="1px" borderRadius="md" borderColor={borderColor} overflowX="auto">
            <Text fontWeight="600" mb="3">Daftar Siswa</Text>
            {loadingSiswa ? (
              <Spinner />
            ) : (
              <Table variant="simple" color="gray.500" size="sm">
                <Thead>
                  <Tr>
                    <Th>NIS</Th>
                    <Th>Nama</Th>
                    <Th>Status</Th>
                    <Th>Aksi</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {students.map(s => (
                    <Tr key={s.id}>
                      <Td>{s.nis}</Td>
                      <Td>{s.name}</Td>
                      <Td>
                        <Badge colorScheme={
                          s.status === 'hadir' ? 'green' :
                          s.status === 'izin' ? 'yellow' : 'red'
                        }>
                          {s.status.charAt(0).toUpperCase() + s.status.slice(1)}
                        </Badge>
                      </Td>
                      <Td>
                        <IconButton
                          aria-label="Toggle Status"
                          icon={s.status === 'hadir' ? <MdCancel /> : <MdCheckCircle />}
                          colorScheme={s.status === 'hadir' ? 'red' : 'green'}
                          size="sm"
                          onClick={() => toggleStatus(s.id)}
                        />
                      </Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            )}
          </Box>
        </Flex>

        {lastSavedPresensi && (
          <Box mt="10" p="4" borderWidth="1px" borderRadius="md" borderColor={borderColor}>
            <Text fontWeight="600" mb="2">Presensi Tersimpan:</Text>
            <Text fontSize="sm" mb="1">Tanggal: {lastSavedPresensi.tanggal}</Text>
            <Text fontSize="sm" mb="1">Semester: {lastSavedPresensi.semester}</Text>
            <Text fontSize="sm" mb="1">Pertemuan ke: {lastSavedPresensi.pertemuan_ke}</Text>
            {lastSavedPresensi.keterangan && (
              <Text fontSize="sm" mb="2">Keterangan: {lastSavedPresensi.keterangan}</Text>
            )}

            <Table variant="simple" size="sm" mt="2">
              <Thead>
                <Tr>
                  <Th>NIS</Th>
                  <Th>Nama</Th>
                  <Th>Status</Th>
                </Tr>
              </Thead>
              <Tbody>
                {lastSavedPresensi.siswa.map(s => (
                  <Tr key={s.id}>
                    <Td>{s.nis}</Td>
                    <Td>{s.name}</Td>
                    <Td>
                      <Badge colorScheme={
                        s.status === 'hadir' ? 'green' :
                        s.status === 'izin' ? 'yellow' : 'red'
                      }>
                        {s.status.charAt(0).toUpperCase() + s.status.slice(1)}
                      </Badge>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default ManagePresensi;
