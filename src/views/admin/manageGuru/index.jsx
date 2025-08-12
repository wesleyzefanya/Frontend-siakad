import React, { useEffect, useState, useCallback } from 'react';
import {
  Box, Button, Flex, Input, Table, Tbody, Td, Text, Th, Thead, Tr,
  Spinner, useToast, useDisclosure, Modal, ModalOverlay, ModalContent,
  ModalHeader, ModalCloseButton, ModalBody, ModalFooter, FormControl,
  FormLabel, useColorModeValue,
} from '@chakra-ui/react';
import axios from 'axios';
import { EditIcon, DeleteIcon } from '@chakra-ui/icons';

const API_BASE_URL = 'http://localhost:8000/api';

const ManageGuru = () => {
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();

  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [editingGuru, setEditingGuru] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const token = localStorage.getItem('token');

  const [formData, setFormData] = useState({
    nama: '',
    nip: '',
    email: '',
    password: '',
    no_hp: '',
    alamat: '',
  });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const guruRes = await axios.get(`${API_BASE_URL}/admin/gurus`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const guruList = Array.isArray(guruRes.data.data) ? guruRes.data.data : guruRes.data;
      setData(guruList);
      setFilteredData(guruList);
    } catch (err) {
      toast({
        title: 'Gagal memuat data guru',
        description: err.response?.data?.message || err.message,
        status: 'error',
        position: 'top',
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  }, [token, toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearch = (e) => {
    const keyword = e.target.value.toLowerCase();
    setSearch(keyword);
    setCurrentPage(1);
    const filtered = data.filter((guru) =>
      guru.nama.toLowerCase().includes(keyword) ||
      guru.nip.toLowerCase().includes(keyword) ||
      guru.email.toLowerCase().includes(keyword)
    );
    setFilteredData(filtered);
  };

  const openAddModal = () => {
    setEditingGuru(null);
    setFormData({
      nama: '',
      nip: '',
      email: '',
      password: '',
      no_hp: '',
      alamat: '',
    });
    onOpen();
  };

  const openEditModal = (guru) => {
    setEditingGuru(guru);
    setFormData({
      nama: guru.nama,
      nip: guru.nip,
      email: guru.email,
      password: '',
      no_hp: guru.no_hp || '',
      alamat: guru.alamat || '',
    });
    onOpen();
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.nama || !formData.nip || !formData.email) {
      toast({
        title: 'Validasi gagal',
        description: 'Nama, NIP dan Email wajib diisi',
        status: 'warning',
        position: 'top',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingGuru) {
        const updateData = { ...formData };
        if (!updateData.password) delete updateData.password;

        await axios.put(`${API_BASE_URL}/admin/gurus/${editingGuru.id}`, updateData, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast({ title: 'Guru diperbarui', status: 'success', position: 'top' });
      } else {
        await axios.post(`${API_BASE_URL}/admin/gurus`, formData, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast({ title: 'Guru ditambahkan', status: 'success', position: 'top' });
      }
      onClose();
      fetchData();
    } catch (err) {
      toast({
        title: 'Gagal menyimpan data guru',
        description: err.response?.data?.message || err.message,
        status: 'error',
        position: 'top',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus guru ini?')) return;
    try {
      await axios.delete(`${API_BASE_URL}/admin/gurus/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast({ title: 'Guru dihapus', status: 'success', position: 'top' });
      fetchData();
    } catch (err) {
      toast({
        title: 'Gagal menghapus guru',
        description: err.response?.data?.message || err.message,
        status: 'error',
        position: 'top',
      });
    }
  };

  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentData = filteredData.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  return (
    <Box pt={{ base: '130px', md: '80px', xl: '80px' }} px={4}>
      <Flex mb={6} justify="space-between" align="center">
        <Text fontSize="2xl" fontWeight="semibold">Kelola Guru</Text>
        <Flex align="center" gap={4}>
          <Input
            placeholder="Cari guru berdasarkan nama, nip, atau email..."
            value={search}
            onChange={handleSearch}
            size="md"
            maxW="300px"
          />
          <Button colorScheme="blue" onClick={openAddModal}>+ Tambah Guru</Button>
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
                <Th>NIP</Th>
                <Th>Email</Th>
                <Th>No HP</Th>
                <Th>Alamat</Th>
                <Th>Aksi</Th>
              </Tr>
            </Thead>
            <Tbody>
              {currentData.map((guru, idx) => (
                <Tr key={guru.id} bg={idx % 2 === 0 ? 'blue.100' : 'white'}>
                  <Td>{indexOfFirst + idx + 1}</Td>
                  <Td>{guru.nama}</Td>
                  <Td>{guru.nip}</Td>
                  <Td>{guru.email}</Td>
                  <Td>{guru.no_hp || '-'}</Td>
                  <Td>{guru.alamat || '-'}</Td>
                  <Td>
                    <Flex gap={2}>
                      <Button size="sm" colorScheme="yellow" onClick={() => openEditModal(guru)}>
                        <EditIcon />
                      </Button>
                      <Button size="sm" colorScheme="red" onClick={() => handleDelete(guru.id)}>
                        <DeleteIcon />
                      </Button>
                    </Flex>
                  </Td>
                </Tr>
              ))}
              {currentData.length === 0 && (
                <Tr>
                  <Td colSpan={7} textAlign="center" py={6}>
                    <Text>Tidak ada data ditemukan</Text>
                  </Td>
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
          <ModalHeader>{editingGuru ? 'Edit Guru' : 'Tambah Guru'}</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            {['nama', 'nip', 'email', 'no_hp', 'alamat'].map((field) => (
              <FormControl key={field} mb={3}>
                <FormLabel textTransform="capitalize">{field}</FormLabel>
                <Input
                  name={field}
                  value={formData[field]}
                  onChange={handleInputChange}
                />
              </FormControl>
            ))}

            <FormControl mb={3}>
              <FormLabel>
                Password{' '}
                {editingGuru && (
                  <Text fontSize="xs" color="gray.500" display="inline">
                    (Kosongkan jika tidak ingin mengubah)
                  </Text>
                )}
              </FormLabel>
              <Input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder={editingGuru ? 'Biarkan kosong jika tidak diubah' : ''}
              />
            </FormControl>
          </ModalBody>

          <ModalFooter>
            <Button onClick={onClose} variant="ghost" mr={3}>
              Batal
            </Button>
            <Button colorScheme="blue" onClick={handleSubmit} isLoading={isSubmitting}>
              {editingGuru ? 'Simpan' : 'Tambah'}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default ManageGuru;
