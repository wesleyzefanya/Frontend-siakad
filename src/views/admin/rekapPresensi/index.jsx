import React, { useEffect, useState } from "react";
import axios from "../../../lib/axios";
import {
  Box,
  Button,
  Select,
  Text,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Spinner,
  useToast,
} from "@chakra-ui/react";

const RekapPresensi = () => {
  const toast = useToast();
  const [kelasList, setKelasList] = useState([]);
  const [jadwalList, setJadwalList] = useState([]);
  const [selectedKelas, setSelectedKelas] = useState("");
  const [selectedMapel, setSelectedMapel] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("1");
  const [rekapData, setRekapData] = useState([]);
  const [kelasNama, setKelasNama] = useState("");
  const [mapelNama, setMapelNama] = useState("");
  const [loading, setLoading] = useState(false);

  // Ambil data kelas dan jadwal saat komponen dimount
  useEffect(() => {
    fetchKelas();
    fetchJadwal();
  }, []);

  const fetchKelas = async () => {
    try {
      const res = await axios.get("/admin/kelas");
      const data = res.data.data ?? res.data;
      setKelasList(Array.isArray(data) ? data : []);
    } catch (err) {
      toast({ title: "Gagal mengambil data kelas", status: "error" });
    }
  };

  const fetchJadwal = async () => {
    try {
      const res = await axios.get("/admin/jadwal-pelajaran");
      const data = res.data.data ?? res.data;
      setJadwalList(Array.isArray(data) ? data : []);
    } catch (err) {
      toast({ title: "Gagal mengambil data jadwal", status: "error" });
    }
  };

  const fetchRekap = async () => {
    if (!selectedKelas || !selectedMapel || !selectedSemester) {
      toast({ title: "Harap pilih semua opsi", status: "warning" });
      return;
    }

    setLoading(true);
    try {
      const res = await axios.get("/admin/rekap-presensi", {
        params: {
          kelas_id: selectedKelas,
          mapel_id: selectedMapel,
          semester: selectedSemester,
        },
      });

      setRekapData(res.data.data);
      setKelasNama(res.data.kelas);
      setMapelNama(res.data.mapel);
    } catch (err) {
      toast({
        title: "Gagal mengambil rekap presensi",
        description: err?.response?.data?.message || "Terjadi kesalahan",
        status: "error",
      });
      setRekapData([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box p={6}>
      <Text fontSize="2xl" fontWeight="bold" mb={4}>
        Rekap Presensi Siswa
      </Text>

      <Box display="flex" gap={4} flexWrap="wrap" mb={4}>
        <Select
          placeholder="Pilih Kelas"
          value={selectedKelas}
          onChange={(e) => setSelectedKelas(e.target.value)}
        >
          {kelasList.map((kelas) => (
            <option key={kelas.id} value={kelas.id}>
              {kelas.nama_kelas}
            </option>
          ))}
        </Select>

        <Select
          placeholder="Pilih Jadwal / Mapel"
          value={selectedMapel}
          onChange={(e) => setSelectedMapel(e.target.value)}
        >
          {jadwalList.map((jadwal) => (
            <option key={jadwal.id} value={jadwal.id}>
              {jadwal.mata_pelajaran?.nama} | {jadwal.kelas?.nama_kelas} | {jadwal.hari},{" "}
              {jadwal.jam_mulai} - {jadwal.jam_selesai}
            </option>
          ))}
        </Select>

        <Select
          value={selectedSemester}
          onChange={(e) => setSelectedSemester(e.target.value)}
        >
          <option value="1">Semester 1</option>
          <option value="2">Semester 2</option>
        </Select>

        <Button colorScheme="blue" onClick={fetchRekap}>
          Tampilkan Rekap
        </Button>
      </Box>

      {loading ? (
        <Spinner />
      ) : rekapData.length === 0 ? (
        <Text color="gray.600">Tidak ada data presensi ditampilkan.</Text>
      ) : (
        <Box overflowX="auto">
          <Text fontSize="lg" mb={2}>
            Kelas: <strong>{kelasNama}</strong> | Mapel:{" "}
            <strong>{mapelNama}</strong>
          </Text>
          <Table variant="simple" size="sm">
            <Thead>
              <Tr>
                <Th>No</Th>
                <Th>Nama</Th>
                <Th>NIS</Th>
                <Th>Hadir</Th>
                <Th>Izin</Th>
                <Th>Alpha</Th>
                <Th>Total</Th>
                <Th>%</Th>
              </Tr>
            </Thead>
            <Tbody>
              {rekapData.map((item, index) => (
                <Tr key={item.siswa_id}>
                  <Td>{index + 1}</Td>
                  <Td>{item.nama}</Td>
                  <Td>{item.nis}</Td>
                  <Td>{item.hadir}</Td>
                  <Td>{item.izin}</Td>
                  <Td>{item.alpha}</Td>
                  <Td>{item.total}</Td>
                  <Td>{item.persentase_kehadiran}%</Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </Box>
      )}
    </Box>
  );
};

export default RekapPresensi;
