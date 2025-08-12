import React, { useEffect, useState } from "react";
import { Box, Text, useColorModeValue, Spinner, Center } from "@chakra-ui/react";
import Chart from "react-apexcharts";
import axios from "../../../lib/axios";

const PerformancePieChart = ({ tahunAjaranId }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const textColor = useColorModeValue("secondaryGray.900", "white");
  const bgColor = useColorModeValue("white", "gray.800");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get("/admin/statistik/siswa-per-kelas", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            tahun_ajaran_id: tahunAjaranId,
          },
        });
        setData(response.data);
      } catch (error) {
        console.error("Error fetching chart data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (tahunAjaranId) {
      fetchData();
    }
  }, [tahunAjaranId]);

  const chartOptions = {
    labels: data.map((item) => item.kelas),
    legend: {
      position: "bottom",
    },
    colors: [
      "#1E90FF", "#FF7F50", "#3CB371", "#FF69B4", "#FFD700",
      "#8A2BE2", "#00CED1", "#DC143C", "#2E8B57", "#FF4500",
    ],
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            width: 300,
          },
          legend: {
            position: "bottom",
          },
        },
      },
    ],
    noData: {
      text: "Belum ada data",
      align: 'center',
      verticalAlign: 'middle',
      style: {
        color: textColor,
        fontSize: '16px',
      },
    },
  };

  const chartSeries = data.map((item) => item.jumlah);

  return (
    <Box
      p={4}
      bg={bgColor}
      borderRadius="xl"
      boxShadow="md"
      minH="350px"
      display="flex"
      flexDirection="column"
    >
      <Text fontSize="xl" fontWeight="bold" mb={4} color={textColor}>
        Distribusi Siswa per Kelas
      </Text>

      {loading ? (
        <Center flexGrow={1}>
          <Spinner size="lg" />
        </Center>
      ) : (
        <Box flexGrow={1} display="flex" justifyContent="center" alignItems="center">
          <Chart
            options={chartOptions}
            series={chartSeries}
            type="donut"
            width="100%"
            height={260} // ✅ Ukuran tinggi konsisten agar tidak tumpuk
          />
        </Box>
      )}
    </Box>
  );
};

export default PerformancePieChart;
