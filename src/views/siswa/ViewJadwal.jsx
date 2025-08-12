import React, { useEffect, useState } from 'react';
import {
  Box,
  Text,
  Grid,
  GridItem,
  Heading,
  useColorModeValue,
  Spinner,
  Center,
  Badge,
  useToast,
  Divider,
} from '@chakra-ui/react';
import axios from '../../lib/axios'; // gunakan instance axios dari src/lib/axios.js

const JAM_LIST = ['07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00'];
const HARI_LIST = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

const ViewJadwalGrid = () => {
  const [jadwalByHari, setJadwalByHari] = useState({});
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const cellBg = useColorModeValue('white', 'gray.700');
  const cellActiveBg = useColorModeValue('blue.50', 'blue.900');
  const headerBg = useColorModeValue('gray.100', 'gray.800');

  useEffect(() => {
    const fetchJadwal = async () => {
      try {
        const res = await axios.get('/auth/siswa/jadwal');
        setJadwalByHari(res.data);
      } catch (err) {
        console.error('Gagal ambil jadwal:', err);
        toast({
          title: 'Gagal memuat jadwal.',
          description: 'Periksa koneksi atau login ulang.',
          status: 'error',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchJadwal();
  }, [toast]);

  if (loading) {
    return (
      <Center minH="80vh">
        <Spinner size="xl" color="blue.500" />
      </Center>
    );
  }

  return (
    <Box px={{ base: 4, md: 8 }} py={10}>
      <Heading fontSize="2xl" mb={4}>Jadwal Pelajaran Mingguan</Heading>
      <Divider mb={6} />

      <Box overflowX="auto">
        <Grid
          templateColumns={`120px repeat(${JAM_LIST.length}, 1fr)`}
          border="1px solid"
          borderColor={borderColor}
          borderRadius="md"
          overflow="hidden"
          minW="800px"
        >
          {/* Header Jam */}
          <GridItem bg={headerBg} fontWeight="bold" p={3} textAlign="center">
            Hari / Jam
          </GridItem>
          {JAM_LIST.map(jam => (
            <GridItem key={jam} bg={headerBg} fontWeight="bold" textAlign="center" p={3} borderLeft="1px solid" borderColor={borderColor}>
              {jam}
            </GridItem>
          ))}

          {/* Baris Jadwal per Hari */}
          {HARI_LIST.map(hari => (
            <React.Fragment key={hari}>
              {/* Label Hari */}
              <GridItem borderTop="1px solid" borderColor={borderColor} fontWeight="semibold" p={3} textAlign="center" bg={headerBg}>
                {hari}
              </GridItem>

              {JAM_LIST.map(jam => {
                const match = jadwalByHari[hari]?.find(item => item.jam_mulai === jam);

                return (
                  <GridItem
                    key={`${hari}-${jam}`}
                    p={3}
                    borderTop="1px solid"
                    borderLeft="1px solid"
                    borderColor={borderColor}
                    bg={match ? cellActiveBg : cellBg}
                    fontSize="sm"
                  >
                    {match ? (
                      <>
                        <Text fontWeight="bold" mb="1">{match.mata_pelajaran?.nama}</Text>
                        <Text fontSize="sm">{match.guru?.nama}</Text>
                        <Badge colorScheme="gray" fontSize="0.7em" mt="1">{match.ruangan?.nama}</Badge>
                      </>
                    ) : (
                      <Text color="gray.400" fontSize="xs" textAlign="center">-</Text>
                    )}
                  </GridItem>
                );
              })}
            </React.Fragment>
          ))}
        </Grid>
      </Box>
    </Box>
  );
};

export default ViewJadwalGrid;
