// src/pages/siswa/ViewDataPribadi.jsx
import React, { useEffect, useState } from 'react';
import {
  Box, Heading, Text, SimpleGrid, useColorModeValue, Avatar, Flex, VStack,
  StackDivider, Icon, Input, Button, Select, useToast, Spinner
} from '@chakra-ui/react';
import { MdEmail, MdErrorOutline, MdPermIdentity } from 'react-icons/md';
import axios from 'axios';
import { useAuth } from 'contexts/AuthContext';

const InfoField = ({ label, value, editable, onChange, name, type = 'text', placeholder }) => {
  const textColor = useColorModeValue('gray.600', 'gray.400');
  const valueColor = useColorModeValue('gray.800', 'white');

  return (
    <Box>
      <Text fontSize="sm" color={textColor}>{label}</Text>
      {editable ? (
        type === 'select' ? (
          <Select name={name} value={value || ''} onChange={onChange}>
            <option value="">Pilih</option>
            {placeholder?.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </Select>
        ) : (
          <Input name={name} value={value || ''} onChange={onChange} placeholder={`Masukkan ${label}`} type={type} />
        )
      ) : value ? (
        <Text fontWeight="medium" color={valueColor}>{value}</Text>
      ) : (
        <Flex align="center">
          <Icon as={MdErrorOutline} color="red.500" mr={2} />
          <Text fontSize="sm" fontStyle="italic" color="red.500">Perlu Dilengkapi</Text>
        </Flex>
      )}
    </Box>
  );
};

export default function ViewDataPribadi() {
  const { currentUser } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [formData, setFormData] = useState({});
  const [editMode, setEditMode] = useState(false);
  const [fotoFile, setFotoFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  const pageBg = useColorModeValue('gray.50', 'gray.800');
  const cardBg = useColorModeValue('white', 'gray.700');
  const textColor = useColorModeValue('gray.800', 'white');
  const mutedTextColor = useColorModeValue('gray.500', 'gray.400');

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:8000/api/auth/siswa/me', {
        headers: {
          Authorization: `Bearer ${currentUser?.token}`,
        },
      });
      setData(res.data);
      setFormData(res.data);
    } catch (error) {
      toast({
        title: 'Gagal mengambil data profil siswa.',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser?.token) fetchProfile();
  }, [currentUser]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitEdit = async () => {
    try {
      await axios.put('http://localhost:8000/api/auth/siswa/update', formData, {
        headers: { Authorization: `Bearer ${currentUser.token}` },
      });
      await fetchProfile();
      setEditMode(false);
      toast({ title: 'Data berhasil diperbarui.', status: 'success', duration: 3000, isClosable: true });
    } catch (err) {
      toast({
        title: 'Gagal memperbarui data.',
        description: err.response?.data?.message || 'Terjadi kesalahan.',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const handleUploadFoto = async () => {
    if (!fotoFile) {
      toast({ title: 'Pilih file terlebih dahulu.', status: 'warning', duration: 3000, isClosable: true });
      return;
    }

    const form = new FormData();
    form.append('foto', fotoFile);

    try {
      setUploading(true);
      await axios.post('http://localhost:8000/api/auth/siswa/upload-foto', form, {
        headers: {
          Authorization: `Bearer ${currentUser.token}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      await fetchProfile();
      toast({ title: 'Foto berhasil diupload.', status: 'success', duration: 3000, isClosable: true });
    } catch (err) {
      toast({
        title: 'Upload gagal',
        description: err.response?.data?.message || 'Terjadi kesalahan.',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setUploading(false);
      setFotoFile(null);
    }
  };

  if (loading) return <Box p={8} textAlign="center"><Spinner size="xl" /></Box>;

  const fotoUrl = data?.foto ? `http://localhost:8000/storage/foto_siswa/${data.foto}` : '';

  return (
    <Box bg={pageBg} pt={{ base: '100px', md: '120px' }} pb={8} px={{ base: 4, md: 8 }} minH="100vh">
      <Flex justify="space-between" align="center" mb={6}>
        <Heading as="h1" size="xl" color={textColor}>Profil Siswa</Heading>
        <Button onClick={() => (editMode ? handleSubmitEdit() : setEditMode(true))} colorScheme={editMode ? 'green' : 'blue'}>
          {editMode ? 'Simpan' : 'Edit'}
        </Button>
      </Flex>

      <Flex direction={{ base: 'column', md: 'row' }} align="center" bg={cardBg} p={6} borderRadius="xl" boxShadow="md" mb={8}>
        <Avatar size="xl" name={formData.nama} src={fotoUrl} mr={{ md: 6 }} mb={{ base: 4, md: 0 }} />
        <Box textAlign={{ base: 'center', md: 'left' }}>
          <Heading as="h2" size="lg" color={textColor}>{formData.nama}</Heading>
          <Flex align="center" mt={2} justify={{ base: 'center', md: 'flex-start' }} color={mutedTextColor}>
            <Icon as={MdPermIdentity} w={5} h={5} mr={2} />
            <Text>{data.nis}</Text>
          </Flex>
          <Flex align="center" mt={1} justify={{ base: 'center', md: 'flex-start' }} color={mutedTextColor}>
            <Icon as={MdEmail} w={5} h={5} mr={2} />
            <Text>{data.email}</Text>
          </Flex>

          {editMode && (
            <Flex mt={4} gap={2}>
              <Input type="file" accept="image/*" onChange={(e) => setFotoFile(e.target.files[0])} />
              <Button colorScheme="teal" onClick={handleUploadFoto} isLoading={uploading}>
                Upload
              </Button>
            </Flex>
          )}
        </Box>
      </Flex>

      <Box bg={cardBg} p={6} borderRadius="xl" boxShadow="md">
        <VStack divider={<StackDivider />} spacing={6} align="stretch">
          <Box>
            <Heading size="md" mb={4}>Data Diri Siswa</Heading>
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
              <InfoField label="Nama Lengkap" value={formData.nama} name="nama" onChange={handleChange} editable={editMode} />
              <InfoField label="NIS" value={data.nis} editable={false} />
              <InfoField label="Tanggal Lahir" value={formData.tanggal_lahir} name="tanggal_lahir" type="date" onChange={handleChange} editable={editMode} />
              <InfoField label="Jenis Kelamin" value={formData.jenis_kelamin} name="jenis_kelamin" type="select" onChange={handleChange} editable={editMode} placeholder={['Laki-laki', 'Perempuan']} />
              <InfoField label="Agama" value={formData.agama} name="agama" onChange={handleChange} editable={editMode} />
            </SimpleGrid>
          </Box>

          <Box>
            <Heading size="md" mb={4}>Informasi Kontak</Heading>
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
              <InfoField label="Alamat Tinggal" value={formData.alamat} name="alamat" onChange={handleChange} editable={editMode} />
              <InfoField label="No. HP Siswa" value={formData.no_hp} name="no_hp" onChange={handleChange} editable={editMode} />
              <InfoField label="Email Siswa" value={data.email} editable={false} />
            </SimpleGrid>
          </Box>

          <Box>
            <Heading size="md" mb={4}>Data Orang Tua</Heading>
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
              <InfoField label="Nama Ayah" value={formData.nama_ayah} name="nama_ayah" onChange={handleChange} editable={editMode} />
              <InfoField label="Nama Ibu" value={formData.nama_ibu} name="nama_ibu" onChange={handleChange} editable={editMode} />
              <InfoField label="No. HP Orang Tua" value={formData.no_hp_ortu} name="no_hp_ortu" onChange={handleChange} editable={editMode} />
              <InfoField label="Alamat Orang Tua" value={formData.alamat_ortu} name="alamat_ortu" onChange={handleChange} editable={editMode} />
            </SimpleGrid>
          </Box>
        </VStack>
      </Box>
    </Box>
  );
}
