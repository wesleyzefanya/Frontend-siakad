import React from 'react';
import { Box, Button, Heading, VStack } from '@chakra-ui/react';
import { Link } from 'react-router-dom';

const SiswaDashboard = () => {
  return (
    <Box p="6">
      <Heading mb="6">Dashboard Siswa</Heading>
      <VStack spacing="4" align="start">
        <Button as={Link} to="/siswa/ViewNilai" colorScheme="blue" size="md" width="100%">
          Melihat Nilai
        </Button>
        <Button as={Link} to="/siswa/ViewJadwal" colorScheme="blue" size="md" width="100%">
          Melihat Jadwal Pelajaran
        </Button>
        <Button as={Link} to="/siswa/ViewDataPribadi" colorScheme="blue" size="md" width="100%">
          Melihat Data Pribadi Siswa
        </Button>
        <Button as={Link} to="/siswa/ViewPresensi" colorScheme="blue" size="md" width="100%">
          Melihat Presensi Siswa
        </Button>
      </VStack>
    </Box>
  );
};

export default SiswaDashboard;
