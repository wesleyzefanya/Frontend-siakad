import React, { useEffect, useState } from 'react';
import {
  Box, Heading, Text, Stack, Badge, Spinner, useToast,
} from '@chakra-ui/react';
import axios from 'axios';

const ReminderPenilaian = ({ token }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    const fetchReminder = async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/auth/guru/nilai/penilaian-belum', {

          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setData(res.data.data || []);
      } catch (err) {
        toast({
          title: 'Gagal memuat reminder penilaian.',
          status: 'error',
          duration: 3000,
          isClosable: true,
        });
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchReminder();
  }, [token, toast]);

  return (
    <Box bg="white" p={5} rounded="xl" shadow="md" mb={6}>
      <Heading size="md" mb={3}>🔔 Reminder Penilaian</Heading>
      {loading ? (
        <Spinner />
      ) : data.length > 0 ? (
        <Stack spacing={4}>
          {data.map((item, idx) => (
            <Box key={idx} p={4} bg="gray.50" rounded="md" borderLeft="4px solid #3182ce">
              <Text fontWeight="bold" mb={1}>
                {item.mata_pelajaran} - Kelas <Badge colorScheme="blue">{item.kelas}</Badge> ({item.semester})
              </Text>
              <Text fontSize="sm" mb={2}>
                Total siswa: {item.jumlah_siswa}, sudah dinilai: {item.jumlah_dinilai}, belum dinilai: <strong>{item.sisa_belum_dinilai}</strong>
              </Text>
              <Stack spacing={1} pl={4}>
                {item.siswa_belum_dinilai.map((siswa, i) => (
                  <Text key={i} fontSize="sm">• {siswa.nama}</Text>
                ))}
              </Stack>
            </Box>
          ))}
        </Stack>
      ) : (
        <Text color="gray.500">Semua siswa sudah dinilai 🎉</Text>
      )}
    </Box>
  );
};

export default ReminderPenilaian;
