import React, { useState } from 'react';
import {
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Input,
  Select,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  Textarea,
  useColorModeValue,
  Badge,
  IconButton,
} from '@chakra-ui/react';
import { MdCheckCircle, MdCancel } from 'react-icons/md';

const ManagePresensi = () => {
  const [formData, setFormData] = useState({
    tanggal: '',
    kelas: '',
    mataPelajaran: '',
    jamPelajaran: '',
    jumlahSiswa: '',
    keterangan: '',
  });

  const [students, setStudents] = useState([
    { id: '20170101', name: 'Galih Nurdi', status: 'Hadir' },
    { id: '20170102', name: 'Dewi Rahmawati', status: 'Hadir' },
    { id: '20170103', name: 'Rina Lestari', status: 'Tidak Hadir' },
    { id: '20170104', name: 'Tulus Santoso', status: 'Hadir' },
    { id: '20170105', name: 'Siti Nurjanah', status: 'Hadir' },
  ]);

  const textColor = useColorModeValue('secondaryGray.900', 'white');
  const borderColor = useColorModeValue('gray.200', 'whiteAlpha.100');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const toggleStatus = (id) => {
    setStudents(prev =>
      prev.map(student =>
        student.id === id
          ? { ...student, status: student.status === 'Hadir' ? 'Tidak Hadir' : 'Hadir' }
          : student
      )
    );
  };

  const handleSave = () => {
    // Implement save logic here
    alert('Data presensi disimpan');
  };

  return (
    <Box pt={{ base: '130px', md: '80px', xl: '80px' }} px="4">
      <Box bg="white" p="6" borderRadius="md" boxShadow="md">
        <Text fontSize="22px" fontWeight="700" mb="6" color={textColor}>
          Mengelola Presensi Siswa
        </Text>
        <Flex gap="6" flexWrap="wrap">
          <Box flex="1" minW="300px" maxW="400px" p="4" borderWidth="1px" borderRadius="md" borderColor={borderColor}>
            <Text fontWeight="600" mb="4">Data Presensi Siswa</Text>
            <FormControl mb="3">
              <FormLabel>Tanggal</FormLabel>
              <Input type="date" name="tanggal" value={formData.tanggal} onChange={handleInputChange} />
            </FormControl>
            <FormControl mb="3">
              <FormLabel>Kelas</FormLabel>
              <Select name="kelas" value={formData.kelas} onChange={handleInputChange} placeholder="Pilih Kelas">
                <option value="7A">7A</option>
                <option value="7B">7B</option>
                <option value="8A">8A</option>
                <option value="8B">8B</option>
                <option value="9A">9A</option>
                <option value="9B">9B</option>
              </Select>
            </FormControl>
            <FormControl mb="3">
              <FormLabel>Mata Pelajaran</FormLabel>
              <Input name="mataPelajaran" value={formData.mataPelajaran} onChange={handleInputChange} placeholder="Mata Pelajaran" />
            </FormControl>
            <FormControl mb="3">
              <FormLabel>Jam Pelajaran</FormLabel>
              <Input name="jamPelajaran" value={formData.jamPelajaran} onChange={handleInputChange} placeholder="Jam Pelajaran" />
            </FormControl>
            <FormControl mb="3">
              <FormLabel>Jumlah Siswa</FormLabel>
              <Input name="jumlahSiswa" value={formData.jumlahSiswa} onChange={handleInputChange} placeholder="Jumlah Siswa" type="number" />
            </FormControl>
            <FormControl mb="3">
              <FormLabel>Keterangan</FormLabel>
              <Textarea name="keterangan" value={formData.keterangan} onChange={handleInputChange} placeholder="Keterangan" />
            </FormControl>
            <Button colorScheme="blue" onClick={handleSave} mt="4" width="100%">
              Simpan
            </Button>
          </Box>
          <Box flex="2" minW="300px" p="4" borderWidth="1px" borderRadius="md" borderColor={borderColor} overflowX="auto">
            <Table variant="simple" color="gray.500" size="sm">
              <Thead>
                <Tr>
                  <Th>NIS</Th>
                  <Th>Nama Siswa</Th>
                  <Th>Status</Th>
                  <Th>Aksi</Th>
                </Tr>
              </Thead>
              <Tbody>
                {students.map(student => (
                  <Tr key={student.id}>
                    <Td>{student.id}</Td>
                    <Td>{student.name}</Td>
                    <Td>
                      <Badge colorScheme={student.status === 'Hadir' ? 'green' : 'red'}>
                        {student.status}
                      </Badge>
                    </Td>
                    <Td>
                      <IconButton
                        aria-label="Toggle Status"
                        icon={student.status === 'Hadir' ? <MdCancel /> : <MdCheckCircle />}
                        colorScheme={student.status === 'Hadir' ? 'red' : 'green'}
                        size="sm"
                        onClick={() => toggleStatus(student.id)}
                      />
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </Box>
        </Flex>
      </Box>
    </Box>
  );
};

export default ManagePresensi;
