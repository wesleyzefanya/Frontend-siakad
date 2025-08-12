// File: TimetableGrid.jsx

import React, { useEffect, useState } from 'react';
import {
  Box, Grid, GridItem, Text, Spinner, useColorModeValue,
  Button, useDisclosure, Modal, ModalOverlay, ModalContent,
  ModalHeader, ModalBody, ModalFooter, ModalCloseButton,
  FormControl, FormLabel, Select, useToast, Flex, Input, IconButton
} from '@chakra-ui/react';
import { DeleteIcon, EditIcon } from '@chakra-ui/icons';
import axios from '../../../lib/axios';

const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];
const jamOptions = ['07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00'];
const warnaList = ['blue.100', 'green.100', 'red.100', 'yellow.100', 'purple.100', 'teal.100', 'orange.100', 'pink.100'];

const getColor = (kelas_id, mapel_id) => warnaList[(kelas_id + mapel_id) % warnaList.length];

const TimetableGrid = () => {
  const [jadwal, setJadwal] = useState([]);
  const [mengajarList, setMengajarList] = useState([]);
  const [ruanganList, setRuanganList] = useState([]);
  const [tahunAjarans, setTahunAjarans] = useState([]);
  const [selectedTahunAjaran, setSelectedTahunAjaran] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('Ganjil');

  const [form, setForm] = useState({ hari: '', jam_mulai: '', jam_selesai: '', mengajar_id: '', ruangan_id: '' });
  const [editId, setEditId] = useState(null);
  const [searchGuru, setSearchGuru] = useState('');
  const [searchKelas, setSearchKelas] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const bgCell = useColorModeValue('gray.100', 'gray.700');
  const borderColor = useColorModeValue('gray.300', 'gray.600');

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [jadwalRes, mengajarRes, ruanganRes, tahunRes] = await Promise.all([
        axios.get('/admin/jadwal-pelajaran'),
        axios.get('/admin/mengajars'),
        axios.get('/admin/ruangans'),
        axios.get('/admin/tahun-ajaran')
      ]);
      setJadwal(jadwalRes.data.data);
      setMengajarList(mengajarRes.data.data);
      setRuanganList(ruanganRes.data.data);
      setTahunAjarans(tahunRes.data.data);
      const aktif = tahunRes.data.data.find(t => t.aktif);
      setSelectedTahunAjaran(aktif?.id ?? '');
    } catch {
      toast({ title: 'Gagal memuat data', status: 'error', isClosable: true });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleFormChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const timeToMinutes = (time) => parseInt(time.split(':')[0]) * 60 + parseInt(time.split(':')[1]);

  const handleSubmit = async () => {
    if (!form.hari || !form.jam_mulai || !form.jam_selesai || !form.mengajar_id || !selectedTahunAjaran || !selectedSemester) {
      toast({ title: 'Lengkapi semua field', status: 'warning', isClosable: true });
      return;
    }

    if (timeToMinutes(form.jam_mulai) >= timeToMinutes(form.jam_selesai)) {
      toast({ title: 'Jam mulai harus lebih awal dari jam selesai', status: 'error', isClosable: true });
      return;
    }

    const mengajar = mengajarList.find(m => m.id === parseInt(form.mengajar_id));
    if (!mengajar || mengajar.tahun_ajaran_id !== selectedTahunAjaran || mengajar.semester !== selectedSemester) {
      toast({ title: 'Data mengajar tidak cocok dengan tahun ajaran & semester terpilih', status: 'error', isClosable: true });
      return;
    }

    const cekRuangan = jadwal.some(j =>
      j.hari === form.hari &&
      j.jam_mulai === form.jam_mulai &&
      j.ruangan_id === parseInt(form.ruangan_id) &&
      j.id !== editId
    );

    if (cekRuangan) {
      toast({ title: 'Ruangan telah digunakan di waktu ini', status: 'error', isClosable: true });
      return;
    }

    const payload = { ...form, tahun_ajaran_id: selectedTahunAjaran };

    setIsSubmitting(true);
    try {
      if (editId) {
        await axios.put(`/admin/jadwal-pelajaran/${editId}`, payload);
        toast({ title: 'Jadwal diperbarui', status: 'success', isClosable: true });
      } else {
        await axios.post('/admin/jadwal-pelajaran', payload);
        toast({ title: 'Jadwal ditambahkan', status: 'success', isClosable: true });
      }
      fetchData();
      setForm({ hari: '', jam_mulai: '', jam_selesai: '', mengajar_id: '', ruangan_id: '' });
      setEditId(null);
      onClose();
    } catch (err) {
      toast({ title: 'Gagal menyimpan', description: err?.response?.data?.message, status: 'error', isClosable: true });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (item) => {
    setEditId(item.id);
    setForm({
      hari: item.hari,
      jam_mulai: item.jam_mulai,
      jam_selesai: item.jam_selesai,
      mengajar_id: String(item.mengajar_id),
      ruangan_id: String(item.ruangan_id ?? '')
    });
    onOpen();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus jadwal ini?')) return;
    try {
      await axios.delete(`/admin/jadwal-pelajaran/${id}`);
      fetchData();
      toast({ title: 'Jadwal dihapus', status: 'info', isClosable: true });
    } catch {
      toast({ title: 'Gagal menghapus jadwal', status: 'error', isClosable: true });
    }
  };

  const filteredJadwal = jadwal.filter(j => {
    const guru = j.mengajar?.guru?.nama?.toLowerCase() || '';
    const kelas = j.mengajar?.kelas?.nama_kelas?.toLowerCase() || '';
    return guru.includes(searchGuru.toLowerCase()) &&
           kelas.includes(searchKelas.toLowerCase()) &&
           j.tahun_ajaran_id === selectedTahunAjaran;
  });

  const filteredMengajar = mengajarList.filter(m =>
    m.tahun_ajaran_id === selectedTahunAjaran && m.semester === selectedSemester
  );

  if (isLoading) return <Box py={10} textAlign="center"><Spinner size="xl" /><Text mt={4}>Memuat jadwal...</Text></Box>;

  return (
    <Box p={4} overflowX="auto">
      <Flex mb={4} gap={2} flexWrap="wrap" align="center">
        <Button colorScheme="teal" onClick={onOpen}>Tambah Jadwal</Button>
        <Select value={selectedTahunAjaran} onChange={(e) => setSelectedTahunAjaran(parseInt(e.target.value))} width="250px">
          <option value="">Pilih tahun ajaran</option>
          {tahunAjarans.map(t => <option key={t.id} value={t.id}>{t.tahun}</option>)}
        </Select>
        <Select value={selectedSemester} onChange={(e) => setSelectedSemester(e.target.value)} width="150px">
          <option value="Ganjil">Ganjil</option>
          <option value="Genap">Genap</option>
        </Select>
        <Input placeholder="Cari guru" value={searchGuru} onChange={(e) => setSearchGuru(e.target.value)} width="200px" />
        <Input placeholder="Cari kelas" value={searchKelas} onChange={(e) => setSearchKelas(e.target.value)} width="200px" />
      </Flex>

      <Grid templateColumns="repeat(6, 1fr)" gap={2}>
        <GridItem bg={bgCell} p={2} fontWeight="bold" border="1px solid" borderColor={borderColor} textAlign="center">Jam / Hari</GridItem>
        {days.map(day => (
          <GridItem key={day} bg={bgCell} p={2} fontWeight="bold" textAlign="center" border="1px solid" borderColor={borderColor}>{day}</GridItem>
        ))}

        {jamOptions.map((jam, i) => (
          <React.Fragment key={i}>
            <GridItem bg={bgCell} p={2} textAlign="center" fontWeight="semibold" border="1px solid" borderColor={borderColor}>Jam ke-{i + 1}</GridItem>
            {days.map(day => {
              const items = filteredJadwal.filter(j => j.hari === day && j.jam_mulai === jam);
              return (
                <GridItem key={day + i} p={2} border="1px solid" borderColor={borderColor} minH="90px" borderRadius="md" bg="white">
                  {items.length > 0 ? items.map(item => (
                    <Box key={item.id} bg={getColor(item.mengajar?.kelas_id ?? 0, item.mengajar?.mata_pelajaran_id ?? 0)} borderRadius="md" p={2} mb={2} boxShadow="sm">
                      <Text fontWeight="bold" fontSize="sm">{item.mengajar?.mata_pelajaran?.nama}</Text>
                      <Text fontSize="sm">{item.mengajar?.guru?.nama}</Text>
                      <Text fontSize="xs">{item.mengajar?.kelas?.nama_kelas}</Text>
                      <Text fontSize="xs">{item.ruangan?.nama}</Text>
                      <Text fontSize="xs">{item.jam_mulai} - {item.jam_selesai}</Text>
                      <Flex justify="end" gap={1} mt={1}>
                        <IconButton icon={<EditIcon />} size="xs" onClick={() => handleEdit(item)} />
                        <IconButton icon={<DeleteIcon />} size="xs" onClick={() => handleDelete(item.id)} />
                      </Flex>
                    </Box>
                  )) : <Flex justify="center" align="center" h="100%"><Text fontSize="sm" color="gray.400">-</Text></Flex>}
                </GridItem>
              );
            })}
          </React.Fragment>
        ))}
      </Grid>

      <Modal isOpen={isOpen} onClose={() => { setEditId(null); onClose(); }} size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{editId ? 'Edit Jadwal' : 'Tambah Jadwal'}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {['hari', 'jam_mulai', 'jam_selesai', 'mengajar_id', 'ruangan_id'].map((field) => (
              <FormControl mb={3} key={field}>
                <FormLabel textTransform="capitalize">{field.replace('_', ' ')}</FormLabel>
                <Select name={field} value={form[field]} onChange={handleFormChange} disabled={isSubmitting}>
                  <option value="">Pilih {field}</option>
                  {field === 'hari' && days.map(day => <option key={day} value={day}>{day}</option>)}
                  {(field === 'jam_mulai' || field === 'jam_selesai') && jamOptions.map(j => <option key={j} value={j}>{j}</option>)}
                  {field === 'mengajar_id' && filteredMengajar.map(m => (
                    <option key={m.id} value={m.id}>{m.guru?.nama} - {m.kelas?.nama_kelas} - {m.mata_pelajaran?.nama}</option>
                  ))}
                  {field === 'ruangan_id' && ruanganList.map(r => <option key={r.id} value={r.id}>{r.nama}</option>)}
                </Select>
              </FormControl>
            ))}
          </ModalBody>
          <ModalFooter>
            <Button colorScheme="teal" mr={3} onClick={handleSubmit} isLoading={isSubmitting}>Simpan</Button>
            <Button onClick={() => { setEditId(null); onClose(); }} disabled={isSubmitting}>Batal</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default TimetableGrid;
