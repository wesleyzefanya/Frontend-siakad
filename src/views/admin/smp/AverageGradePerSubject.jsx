import React, { useEffect, useState } from "react";
import {
  Box,
  Text,
  Spinner,
  Select,
  useColorModeValue,
  Flex,
} from "@chakra-ui/react";
import Chart from "react-apexcharts";
import axios from "../../../lib/axios";

const AverageGradePerSubject = ({ tahunAjaranId }) => {
  const [kelasList, setKelasList] = useState([]);
  const [selectedKelas, setSelectedKelas] = useState(""); // default: semua kelas
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(false);

  const textColor = useColorModeValue("gray.800", "gray.100");
  const labelColor = useColorModeValue("#4B5563", "#D1D5DB");
  const axisColor = useColorModeValue("#9CA3AF", "#6B7280");
  const gridColor = useColorModeValue("#E5E7EB", "#374151");

  const fetchKelasList = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("/admin/kelas", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setKelasList(res.data.data || []);
    } catch (error) {
      console.error("Gagal memuat daftar kelas:", error);
      setKelasList([]);
    }
  };

  const fetchAverageGrades = async () => {
    if (!tahunAjaranId) return;
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const res = await axios.get("/admin/statistik/rata-rata-nilai-mapel", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          tahun_ajaran_id: tahunAjaranId,
          ...(selectedKelas && { kelas_id: selectedKelas }), // hanya dikirim kalau dipilih
        },
      });

      setChartData(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("Gagal memuat rata-rata nilai:", error);
      setChartData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKelasList();
  }, []);

  useEffect(() => {
    fetchAverageGrades();
  }, [selectedKelas, tahunAjaranId]);

  const categories = chartData.map((item) => item.nama_mapel);
  const values = chartData.map((item) => Number(item.rata_rata));

  const series = [
    {
      name: "Nilai Rata-rata",
      data: values,
    },
  ];

  const options = {
    chart: {
      type: "bar",
      toolbar: { show: false },
      animations: {
        enabled: true,
        easing: "easeinout",
        speed: 800,
      },
    },
    plotOptions: {
      bar: {
        borderRadius: 8,
        columnWidth: "45%",
        distributed: true,
        dataLabels: {
          position: "top",
        },
      },
    },
    dataLabels: {
      enabled: true,
      offsetY: -20,
      style: {
        fontSize: "14px",
        fontWeight: "bold",
        colors: [labelColor],
      },
      formatter: (val) => `${val.toFixed(0)}`,
    },
    legend: { show: false },
    xaxis: {
      categories,
      labels: {
        style: {
          fontSize: "13px",
          fontWeight: 500,
          colors: categories.map(() => labelColor),
        },
      },
    },
    yaxis: {
      min: 0,
      max: 100,
      tickAmount: 5,
      title: {
        text: "Nilai",
        style: {
          fontSize: "14px",
          fontWeight: "bold",
          color: labelColor,
        },
      },
      labels: {
        style: {
          colors: axisColor,
          fontSize: "12px",
        },
      },
    },
    colors: [
      "#66DA26", "#546E7A", "#E91E63", "#FF9800",
      "#00E396", "#008FFB", "#775DD0",
    ],
    tooltip: {
      theme: "light",
      y: {
        formatter: (val) => `${val.toFixed(0)} poin`,
      },
    },
    grid: {
      borderColor: gridColor,
      strokeDashArray: 4,
      row: {
        colors: ["#f9fafb", "transparent"],
        opacity: 0.5,
      },
    },
    states: {
      hover: {
        filter: {
          type: "lighten",
          value: 0.9,
        },
      },
    },
  };

  return (
    <Box p={5} bg={useColorModeValue("white", "gray.800")} rounded="2xl" shadow="md">
      <Flex justify="space-between" mb={5} align="center" wrap="wrap" gap={3}>
        <Text fontSize={{ base: "lg", md: "xl" }} fontWeight="bold" color={textColor}>
          📊 Rata-rata Nilai per Mata Pelajaran
        </Text>

        <Select
          placeholder="Semua Kelas"
          value={selectedKelas}
          onChange={(e) => setSelectedKelas(e.target.value)}
          w="200px"
        >
          <option value="">Semua Kelas</option>
          {kelasList.map((kelas) => (
            <option key={kelas.id} value={kelas.id}>
              {kelas.nama_kelas}
            </option>
          ))}
        </Select>
      </Flex>

      {loading ? (
        <Spinner />
      ) : chartData.length === 0 ? (
        <Text color="gray.500" textAlign="center">
          Belum ada data nilai untuk kelas dan tahun ajaran ini.
        </Text>
      ) : (
        <Chart options={options} series={series} type="bar" height={350} width="100%" />
      )}
    </Box>
  );
};

export default AverageGradePerSubject;
