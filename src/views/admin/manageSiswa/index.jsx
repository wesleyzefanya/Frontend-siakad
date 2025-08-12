import React, { useEffect, useState, useCallback } from 'react';
import {
  Box, Button, Flex, Input, Table, Tbody, Td, Text, Th, Thead, Tr,
  Spinner, useToast, useDisclosure, Modal, ModalOverlay, ModalContent,
  ModalHeader, ModalCloseButton, ModalBody, ModalFooter, FormControl,
  FormLabel, useColorModeValue, Select,
} from '@chakra-ui/react';
import axios from 'axios';
import { EditIcon, DeleteIcon } from '@chakra-ui/icons';

const API_BASE_URL = 'http://localhost:8000/api';

const ManageSiswa = () => {
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [editingSiswa, setEditingSiswa] = useState(null);
  const [kelasList, setKelasList] = useState([]);
  const [tahunAjaranAktif, setTahunAjaranAktif] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 10;
  const token = localStorage.getItem('token');

  const [formData, setFormData] = useState({
    nama: '', nis: '', email: '', password: '',
    no_hp: '', alamat: '', kelas_id: '',
  });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [siswaKelasRes, kelasRes, tahunRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/admin/siswa-kelas-aktif`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API_BASE_URL}/admin/kelas`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API_BASE_URL}/admin/tahun-ajaran/aktif`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
      ]);

      const siswaList = siswaKelasRes.data.data.map(item => ({
        ...item.siswa,
        kelas: item.kelas,
      }));

      setData(siswaList);
      setFilteredData(siswaList);
      setKelasList(kelasRes.data.data);
      setTahunAjaranAktif(tahunRes.data);
    } catch (err) {
      toast({
        title: 'Gagal memuat data',
        description: err.response?.data?.message || err.message,
        status: 'error', position: 'top', isClosable: true
      });
    } finally {
      setLoading(false);
    }
  }, [token, toast]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSearch = (e) => {
    const keyword = e.target.value.toLowerCase();
    setSearch(keyword);
    setCurrentPage(1);
    const filtered = data.filter(siswa =>
      siswa.nama.toLowerCase().includes(keyword) ||
      siswa.nis.toLowerCase().includes(keyword) ||
      siswa.email.toLowerCase().includes(keyword)
    );
    setFilteredData(filtered);
  };

  const openAddModal = () => {
    setEditingSiswa(null);
    setFormData({ nama: '', nis: '', email: '', password: '', no_hp: '', alamat: '', kelas_id: '' });
    onOpen();
  };

  const openEditModal = (siswa) => {
    setEditingSiswa(siswa);
    setFormData({
      nama: siswa.nama, nis: siswa.nis, email: siswa.email, password: '',
      no_hp: siswa.no_hp || '', alamat: siswa.alamat || '',
      kelas_id: siswa.kelas?.id || ''
    });
    onOpen();
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.kelas_id || !tahunAjaranAktif?.id) {
      toast({ title: 'Validasi gagal', description: 'Kelas dan Tahun Ajaran wajib diisi', status: 'warning', position: 'top' });
      return;
    }
    setIsSubmitting(true);
    try {
      if (editingSiswa) {
        await axios.put(`${API_BASE_URL}/admin/siswas/${editingSiswa.id}`, formData, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        await axios.post(`${API_BASE_URL}/admin/siswa-lengkap`, {
          ...formData,
          tahun_ajaran_id: tahunAjaranAktif.id
        }, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      toast({ title: editingSiswa ? 'Siswa diperbarui' : 'Siswa ditambahkan', status: 'success', position: 'top' });
      onClose();
      fetchData();
    } catch (err) {
      toast({
        title: 'Gagal menyimpan data',
        description: err.response?.data?.message || err.message,
        status: 'error', position: 'top'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus siswa ini?')) return;
    try {
      await axios.delete(`${API_BASE_URL}/admin/siswas/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast({ title: 'Siswa dihapus', status: 'success', position: 'top' });
      fetchData();
    } catch (err) {
      toast({ title: 'Gagal menghapus siswa', description: err.response?.data?.message || err.message, status: 'error', position: 'top' });
    }
  };

  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentData = filteredData.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  return (
    <Box pt={{ base: '130px', md: '80px', xl: '80px' }} px={4}>
      <Flex px={6} mb={6} justify="space-between" align="center">
        <Text fontSize="2xl" fontWeight="semibold">Data Siswa</Text>
        <Flex align="center" gap={4}>
          <Input
            placeholder="Cari nama, nis, atau email..."
            value={search}
            onChange={handleSearch}
            size="md"
            maxW="300px"
          />
          <Button colorScheme="blue" onClick={openAddModal}>+ Tambah</Button>
        </Flex>
      </Flex>

      {loading ? (
        <Flex justify="center" align="center" h="60vh"><Spinner size="xl" /></Flex>
      ) : (
        <Box overflowX="auto">
          <Table colorScheme="gray">
            <Thead bg="blue.50">
              <Tr>
                <Th>No</Th>
                <Th>Nama</Th>
                <Th>NIS</Th>
                <Th>Email</Th>
                <Th>No HP</Th>
                <Th>Alamat</Th>
                <Th>Kelas</Th>
                <Th>Aksi</Th>
              </Tr>
            </Thead>
            <Tbody>
              {currentData.map((siswa, idx) => (
                <Tr key={siswa.id} bg={idx % 2 === 0 ? 'blue.100' : 'white'}>
                  <Td>{indexOfFirst + idx + 1}</Td>
                  <Td>{siswa.nama}</Td>
                  <Td>{siswa.nis}</Td>
                  <Td>{siswa.email}</Td>
                  <Td>{siswa.no_hp}</Td>
                  <Td>{siswa.alamat}</Td>
                  <Td>{siswa.kelas?.nama_kelas || '-'}</Td>
                  <Td>
                    <Flex gap={2}>
                      <Button size="sm" colorScheme="yellow" onClick={() => openEditModal(siswa)}><EditIcon /></Button>
                      <Button size="sm" colorScheme="red" onClick={() => handleDelete(siswa.id)}><DeleteIcon /></Button>
                    </Flex>
                  </Td>
                </Tr>
              ))}
              {currentData.length === 0 && (
                <Tr>
                  <Td colSpan={8} textAlign="center" py={6}><Text>Tidak ada data ditemukan</Text></Td>
                </Tr>
              )}
            </Tbody>
          </Table>
        </Box>
      )}

      <Flex mt={4} justify="center" gap={2} wrap="wrap">
        {[...Array(totalPages)].map((_, idx) => (
          <Button
            key={`page-${idx}`}
            size="sm"
            onClick={() => setCurrentPage(idx + 1)}
            colorScheme={currentPage === idx + 1 ? 'blue' : 'gray'}
          >
            {idx + 1}
          </Button>
        ))}
      </Flex>

      <Modal isOpen={isOpen} onClose={onClose} isCentered size="md">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{editingSiswa ? 'Edit Siswa' : 'Tambah Siswa'}</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            {['nama', 'nis', 'email', 'no_hp', 'alamat'].map((field) => (
              <FormControl key={field} mb={3}>
                <FormLabel textTransform="capitalize">{field}</FormLabel>
                <Input name={field} value={formData[field]} onChange={handleInputChange} />
              </FormControl>
            ))}
            {!editingSiswa && (
              <FormControl mb={3}>
                <FormLabel>Password</FormLabel>
                <Input name="password" type="password" value={formData.password} onChange={handleInputChange} />
              </FormControl>
            )}
            <FormControl mb={3}>
              <FormLabel>Kelas</FormLabel>
              <Select name="kelas_id" value={formData.kelas_id} onChange={handleInputChange}>
                <option value="">Pilih Kelas</option>
                {kelasList.length === 0 ? (
                  <option disabled>Belum ada data kelas</option>
                ) : (
                  kelasList.map((kelas) => (
                    <option key={kelas.id} value={kelas.id}>{kelas.nama_kelas}</option>
                  ))
                )}
              </Select>
            </FormControl>
          </ModalBody>
          <ModalFooter>
            <Button onClick={onClose} variant="ghost" mr={3}>Batal</Button>
            <Button colorScheme="blue" onClick={handleSubmit} isLoading={isSubmitting}>
              {editingSiswa ? 'Simpan' : 'Tambah'}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default ManageSiswa;
