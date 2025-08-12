import React, { useEffect, useMemo, useState, useCallback } from 'react';
import axios from 'axios';
import {
  Box, Flex, Table, Tbody, Td, Text, Th, Thead, Tr,
  useColorModeValue, Button, Spinner, useToast, Modal,
  ModalOverlay, ModalContent, ModalHeader, ModalFooter,
  ModalBody, ModalCloseButton, Input, useDisclosure,
  InputGroup, InputLeftElement, Icon,
} from '@chakra-ui/react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { SearchIcon } from '@chakra-ui/icons';
import Card from 'components/card/Card';
import Menu from 'components/menu/MainMenu';

const columnHelper = createColumnHelper();

const ManageKelas = () => {
  const textColor = useColorModeValue('gray.800', 'white');
  const borderColor = useColorModeValue('gray.200', 'whiteAlpha.100');
  const bgInput = useColorModeValue('white', 'gray.700');
  const hoverBgColor = useColorModeValue('gray.50', 'gray.700');
  const cardBorderColor = useColorModeValue('gray.100', 'gray.700');
  const cardBgColor = useColorModeValue('white', 'gray.800');

  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();

  const [data, setData] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sorting, setSorting] = useState([]);
  const [loading, setLoading] = useState(true);
  const [namaKelas, setNamaKelas] = useState('');
  const [editingId, setEditingId] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8000/api/admin/kelas', {
        headers: { Authorization: `Bearer ${token}` },
      });

      // ✅ Penanganan jika data dibungkus atau tidak
      const result = response.data;
      if (Array.isArray(result)) {
        setData(result);
      } else if (Array.isArray(result.data)) {
        setData(result.data);
      } else {
        setData([]);
        toast({ title: 'Format data tidak dikenali', status: 'warning' });
      }
    } catch (error) {
      toast({ title: 'Gagal mengambil data kelas', status: 'error', duration: 3000, isClosable: true });
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filteredData = useMemo(() => {
    if (!Array.isArray(data)) return [];
    return data.filter(item => item.nama_kelas?.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [data, searchQuery]);

  const handleSubmit = async () => {
    try {
      const token = localStorage.getItem('token');
      const url = editingId
        ? `http://localhost:8000/api/admin/kelas/${editingId}`
        : `http://localhost:8000/api/admin/kelas`;
      const method = editingId ? axios.put : axios.post;

      await method(url, { nama_kelas: namaKelas }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      toast({ title: editingId ? 'Kelas diperbarui' : 'Kelas ditambahkan', status: 'success' });
      setNamaKelas('');
      setEditingId(null);
      onClose();
      fetchData();
    } catch (err) {
      toast({ title: 'Gagal menyimpan kelas', status: 'error' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus kelas ini?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:8000/api/admin/kelas/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast({ title: 'Kelas dihapus', status: 'success' });
      fetchData();
    } catch (err) {
      toast({ title: 'Gagal menghapus kelas', status: 'error' });
    }
  };

  const columns = [
    columnHelper.display({
      id: 'index',
      header: '#',
      cell: info => <Text fontWeight="medium">{info.row.index + 1}</Text>,
    }),
    columnHelper.accessor('nama_kelas', {
      header: 'Nama Kelas',
      cell: info => <Text>{info.getValue()}</Text>,
    }),
    columnHelper.display({
      id: 'aksi',
      header: 'Aksi',
      cell: info => (
        <Flex gap={2}>
          <Button size="sm" colorScheme="yellow" borderRadius="full" px={4}
            onClick={() => {
              setNamaKelas(info.row.original.nama_kelas);
              setEditingId(info.row.original.id);
              onOpen();
            }}>
            Edit
          </Button>
          <Button size="sm" colorScheme="red" borderRadius="full" px={4}
            onClick={() => handleDelete(info.row.original.id)}>
            Hapus
          </Button>
        </Flex>
      ),
    }),
  ];

  const table = useReactTable({
    data: filteredData,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <Box pt={{ base: '130px', md: '80px', xl: '80px' }} px={4}>
      <Flex px={6} mb={6} justify="space-between" align="center">
        <Text fontSize="2xl" fontWeight="semibold" color={textColor}>
          Data Kelas
        </Text>
        <Flex align="center" gap={4}>
          <InputGroup w={{ base: '150px', md: '250px' }}>
            <InputLeftElement pointerEvents="none">
              <Icon as={SearchIcon} color="gray.400" />
            </InputLeftElement>
            <Input
              placeholder="Cari nama kelas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              size="md"
              bg={bgInput}
              borderRadius="xl"
            />
          </InputGroup>
          <Button colorScheme="blue" onClick={onOpen} borderRadius="lg" px={6} fontWeight="medium">
            + Tambah
          </Button>
          <Menu />
        </Flex>
      </Flex>

      {loading ? (
        <Flex justify="center" align="center" h="60vh">
          <Spinner size="xl" />
        </Flex>
      ) : (
        <Card
          w="100%"
          px={0}
          overflowX="auto"
          maxH="60vh"
          overflowY="auto"
          boxShadow="lg"
          borderRadius="2xl"
          border="1px solid"
          borderColor={cardBorderColor}
          bg={cardBgColor}
        >
          <Table variant="striped" colorScheme="gray" mt={4}>
            <Thead>
              {table.getHeaderGroups().map(headerGroup => (
                <Tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <Th
                      key={header.id}
                      colSpan={header.colSpan}
                      borderColor={borderColor}
                      cursor="pointer"
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      <Flex justify="space-between" align="center">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {{ asc: ' 🔼', desc: ' 🔽' }[header.column.getIsSorted()] ?? null}
                      </Flex>
                    </Th>
                  ))}
                </Tr>
              ))}
            </Thead>
            <Tbody>
              {table.getRowModel().rows.map(row => (
                <Tr key={row.id} _hover={{ bg: hoverBgColor, transition: '0.2s ease' }}>
                  {row.getVisibleCells().map(cell => (
                    <Td key={cell.id} borderColor="transparent">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </Td>
                  ))}
                </Tr>
              ))}
              {filteredData.length === 0 && (
                <Tr>
                  <Td colSpan={columns.length} textAlign="center" py={6}>
                    Tidak ada data ditemukan.
                  </Td>
                </Tr>
              )}
            </Tbody>
          </Table>
        </Card>
      )}

      <Modal
        isOpen={isOpen}
        onClose={() => {
          onClose();
          setEditingId(null);
          setNamaKelas('');
        }}
      >
        <ModalOverlay />
        <ModalContent borderRadius="xl">
          <ModalHeader>{editingId ? 'Edit Kelas' : 'Tambah Kelas'}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Input
              placeholder="Nama Kelas"
              value={namaKelas}
              onChange={(e) => setNamaKelas(e.target.value)}
              bg={bgInput}
              borderRadius="md"
            />
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>Batal</Button>
            <Button colorScheme="blue" onClick={handleSubmit} borderRadius="md">
              Simpan
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default ManageKelas;
