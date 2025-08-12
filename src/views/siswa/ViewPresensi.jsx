import React, { useEffect, useState } from 'react';
import {
  Box, Text, Flex, Progress, Spinner, useToast,
  Stack, Card, CardBody, CardHeader
} from '@chakra-ui/react';
import axios from '../../lib/axios';

const ViewPresensi = () => {
  const [presensiMapel, setPresensiMapel] = useState({});
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    const fetchPresensi = async () => {
      try {
        // Ganti ini dengan API asli kamu jika live
        const res = await axios.get('/auth/siswa/presensi-mapel');

        // ✅ Jika pakai data statis untuk testing:
        // const res = {
        //   data: {
        //     "Pendidikan Agama": {
        //       guru: "Denisa Rahmat",
        //       summary: {
        //         hadir: 0, sakit: 0, izin: 0, alpa: 0, total: 3
        //       },
        //       details: [
        //         { pertemuan: 1, tanggal: "23 Jul 2025", jam: "07:00 - 08:00", keterangan: "Alpa" },
        //         { pertemuan: 2, tanggal: "24 Jul 2025", jam: "07:00 - 08:00", keterangan: "Izin" },
        //         { pertemuan: 3, tanggal: "25 Jul 2025", jam: "07:00 - 08:00", keterangan: "Hadir" }
        //       ]
        //     }
        //   }
        // };

        setPresensiMapel(res.data);
      } catch (error) {
        toast({
          title: 'Gagal mengambil data presensi.',
          description: error.response?.data?.message || 'Terjadi kesalahan.',
          status: 'error',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchPresensi();
  }, []);

  const getProgressColor = (percentage) => {
    if (percentage === 100) return 'green';
    if (percentage >= 75) return 'yellow';
    return 'red';
  };

  return (
    <Box pt={{ base: '120px', md: '80px', xl: '80px' }} px="6">
      <Text fontSize="2xl" fontWeight="bold" mb="6">Rekap Kehadiran Mata Pelajaran</Text>

      {loading ? (
        <Spinner />
      ) : Object.keys(presensiMapel).length === 0 ? (
        <Text>Tidak ada data presensi.</Text>
      ) : (
        <Stack spacing={4}>
          {Object.entries(presensiMapel).map(([mapel, data]) => {
            const { guru, details } = data;

            const total = details.length;
            const hadir = details.filter((d) => d.keterangan.toLowerCase() === 'hadir').length;
            const percentage = total > 0 ? Math.round((hadir / total) * 100) : 0;

            return (
              <Card key={mapel} shadow="sm" borderRadius="lg" p={4}>
                <CardHeader pb={2}>
                  <Text fontWeight="semibold" fontSize="md">{mapel}</Text>
                  <Text fontSize="sm" color="gray.500">Guru: {guru}</Text>
                </CardHeader>

                <CardBody pt={0}>
                  <Flex align="center" justify="space-between" mb={1}>
                    <Text fontSize="sm">Kehadiran</Text>
                    <Text fontSize="sm" fontWeight="semibold">
                      {percentage}%
                    </Text>
                  </Flex>

                  <Progress
                    value={percentage}
                    size="md"
                    colorScheme={getProgressColor(percentage)}
                    borderRadius="md"
                  />
                </CardBody>
              </Card>
            );
          })}
        </Stack>
      )}
    </Box>
  );
};

export default ViewPresensi;
