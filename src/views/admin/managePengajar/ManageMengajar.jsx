import React, { useEffect, useRef, useState } from 'react';
import {
  Box, Button, Table, Thead, Tbody, Tr, Th, Td,
  Select, useDisclosure, Modal, ModalOverlay, ModalContent,
  ModalHeader, ModalBody, ModalFooter, IconButton, Tooltip,
  Heading, useColorModeValue, Text, AlertDialog, AlertDialogOverlay,
  AlertDialogContent, AlertDialogHeader, AlertDialogBody, AlertDialogFooter,
  useToast,
} from '@chakra-ui/react';
import { AddIcon, EditIcon, DeleteIcon } from '@chakra-ui/icons';
import axios from '../../../lib/axios';

const ManageMengajar = () => {
  const [mengajars, setMengajars] = useState([]);
  const [form, setForm] = useState({
    guru_id: '',
    kelas_id: '',
    mata_pelajaran_id: '',
    tahun_ajaran_id: '',
    semester: '',
  });
  const [idEdit, setIdEdit] = useState(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [gurus, setGurus] = useState([]);
  const [kelas, setKelas] = useState([]);
  const [mapel, setMapel] = useState([]);
  const [tahunAjarans, setTahunAjarans] = useState([]);
  const toast = useToast();

  // Konfirmasi hapus
  const [idToDelete, setIdToDelete] = useState(null);
  const {
    isOpen: isAlertOpen,
    onOpen: onAlertOpen,
    onClose: onAlertClose,
  } = useDisclosure();
  const cancelRef = useRef();

  const fetchAll = async () => {
    try {
      const [mRes, gRes, kRes, mpRes, taRes] = await Promise.all([
        axios.get('/admin/mengajars'),
        axios.get('/admin/gurus'),
        axios.get('/admin/kelas'),
        axios.get('/admin/mata-pelajaran'),
        axios.get('/admin/tahun-ajaran'),
      ]);

      setMengajars(mRes.data.data || []);
      setGurus(gRes.data.data || []);
      setKelas(kRes.data.data || []);
      setMapel(mpRes.data.data || []);
      setTahunAjarans(taRes.data.data || []);
    } catch (error) {
      console.error('fetchAll error:', error);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    // Validasi duplikat
    const isDuplicate = mengajars.some((item) =>
      item.guru_id == form.guru_id &&
      item.kelas_id == form.kelas_id &&
      item.mata_pelajaran_id == form.mata_pelajaran_id &&
      item.tahun_ajaran_id == form.tahun_ajaran_id &&
      item.semester === form.semester &&
      item.id !== idEdit
    );

    if (isDuplicate) {
      toast({
        title: 'Data duplikat',
        description: 'Data mengajar dengan kombinasi yang sama sudah ada.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    try {
      if (idEdit) {
        await axios.put(`/admin/mengajars/${idEdit}`, form);
        toast({ title: 'Berhasil diperbarui', status: 'success', duration: 2000 });
      } else {
        await axios.post('/admin/mengajars', form);
        toast({ title: 'Berhasil ditambahkan', status: 'success', duration: 2000 });
      }
      onClose();
      resetForm();
      fetchAll();
    } catch (error) {
      console.error('Submit error:', error);
      toast({ title: 'Gagal menyimpan data', status: 'error', duration: 3000 });
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      await axios.delete(`/admin/mengajars/${idToDelete}`);
      toast({ title: 'Berhasil dihapus', status: 'info', duration: 2000 });
      onAlertClose();
      setIdToDelete(null);
      fetchAll();
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  const handleEdit = (mengajar) => {
    setForm({
      guru_id: mengajar.guru_id,
      kelas_id: mengajar.kelas_id,
      mata_pelajaran_id: mengajar.mata_pelajaran_id,
      tahun_ajaran_id: mengajar.tahun_ajaran_id,
      semester: mengajar.semester || '',
    });
    setIdEdit(mengajar.id);
    onOpen();
  };

  const resetForm = () => {
    setForm({
      guru_id: '',
      kelas_id: '',
      mata_pelajaran_id: '',
      tahun_ajaran_id: '',
      semester: '',
    });
    setIdEdit(null);
  };

  const tableBg = useColorModeValue('white', 'gray.700');
  const hoverBg = useColorModeValue('gray.100', 'gray.600');

  return (
    <Box p={6} bg={useColorModeValue('gray.50', 'gray.800')} minH="100vh">
      <Box
        maxW="7xl"
        mx="auto"
        bg={useColorModeValue('white', 'gray.700')}
        p={6}
        borderRadius="md"
        boxShadow="md"
      >
        <Heading mb={6} size="lg" textAlign="center" color={useColorModeValue('blue.600', 'blue.300')}>
          Manajemen Data Mengajar
        </Heading>

        <Button leftIcon={<AddIcon />} colorScheme="blue" onClick={onOpen} mb={6}>
          Tambah Data Mengajar
        </Button>

        <Table variant="striped" colorScheme="blue" size="md" bg={tableBg}>
          <Thead bg={useColorModeValue('blue.50', 'blue.900')}>
            <Tr>
              <Th>Guru</Th>
              <Th>Kelas</Th>
              <Th>Mata Pelajaran</Th>
              <Th>Tahun Ajaran</Th>
              <Th>Semester</Th>
              <Th textAlign="center">Aksi</Th>
            </Tr>
          </Thead>
          <Tbody>
            {mengajars.length === 0 ? (
              <Tr>
                <Td colSpan={6} textAlign="center" py={10}>
                  <Text fontWeight="semibold" color="gray.500">
                    Tidak ada data mengajar
                  </Text>
                </Td>
              </Tr>
            ) : (
              mengajars.map((item) => (
                <Tr key={item.id} _hover={{ bg: hoverBg }}>
                  <Td>{item.guru?.nama || '-'}</Td>
                  <Td>{item.kelas?.nama_kelas || '-'}</Td>
                  <Td>{item.mata_pelajaran?.nama || '-'}</Td>
                  <Td>{item.tahun_ajaran?.tahun || '-'}</Td>
                  <Td>{item.semester || '-'}</Td>
                  <Td textAlign="center">
                    <Tooltip label="Edit Data">
                      <IconButton
                        icon={<EditIcon />}
                        size="sm"
                        aria-label="Edit"
                        onClick={() => handleEdit(item)}
                        mr={2}
                        colorScheme="yellow"
                      />
                    </Tooltip>
                    <Tooltip label="Hapus Data">
                      <IconButton
                        icon={<DeleteIcon />}
                        size="sm"
                        aria-label="Hapus"
                        colorScheme="red"
                        onClick={() => {
                          setIdToDelete(item.id);
                          onAlertOpen();
                        }}
                      />
                    </Tooltip>
                  </Td>
                </Tr>
              ))
            )}
          </Tbody>
        </Table>

        {/* Modal Tambah/Edit */}
        <Modal isOpen={isOpen} onClose={() => { onClose(); resetForm(); }} size="md" isCentered>
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>{idEdit ? 'Edit' : 'Tambah'} Data Mengajar</ModalHeader>
            <ModalBody>
              <Select name="guru_id" placeholder="Pilih Guru" value={form.guru_id} onChange={handleChange} mb={4}>
                {gurus.map((g) => (
                  <option key={g.id} value={g.id}>{g.nama}</option>
                ))}
              </Select>
              <Select name="kelas_id" placeholder="Pilih Kelas" value={form.kelas_id} onChange={handleChange} mb={4}>
                {kelas.map((k) => (
                  <option key={k.id} value={k.id}>{k.nama_kelas}</option>
                ))}
              </Select>
              <Select name="mata_pelajaran_id" placeholder="Pilih Mata Pelajaran" value={form.mata_pelajaran_id} onChange={handleChange} mb={4}>
                {mapel.map((mp) => (
                  <option key={mp.id} value={mp.id}>{mp.nama}</option>
                ))}
              </Select>
              <Select name="tahun_ajaran_id" placeholder="Pilih Tahun Ajaran" value={form.tahun_ajaran_id} onChange={handleChange} mb={4}>
                {tahunAjarans.map((ta) => (
                  <option key={ta.id} value={ta.id}>{ta.tahun}</option>
                ))}
              </Select>
              <Select name="semester" placeholder="Pilih Semester" value={form.semester} onChange={handleChange} mb={4}>
                <option value="Ganjil">Ganjil</option>
                <option value="Genap">Genap</option>
              </Select>
            </ModalBody>
            <ModalFooter>
              <Button colorScheme="blue" mr={3} onClick={handleSubmit}>
                {idEdit ? 'Update' : 'Simpan'}
              </Button>
              <Button variant="outline" onClick={() => { onClose(); resetForm(); }}>
                Batal
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>

        {/* Alert Konfirmasi Hapus */}
        <AlertDialog isOpen={isAlertOpen} leastDestructiveRef={cancelRef} onClose={onAlertClose} isCentered>
          <AlertDialogOverlay>
            <AlertDialogContent>
              <AlertDialogHeader fontSize="lg" fontWeight="bold">Konfirmasi Hapus</AlertDialogHeader>
              <AlertDialogBody>Apakah kamu yakin ingin menghapus data ini? Tindakan ini tidak dapat dibatalkan.</AlertDialogBody>
              <AlertDialogFooter>
                <Button ref={cancelRef} onClick={onAlertClose}>Batal</Button>
                <Button colorScheme="red" onClick={handleDeleteConfirm} ml={3}>Hapus</Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialogOverlay>
        </AlertDialog>
      </Box>
    </Box>
  );
};

export default ManageMengajar;
