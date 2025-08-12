import React, { useEffect, useState } from "react";
import {
  Box,
  Text,
  Spinner,
  Center,
  useColorModeValue,
} from "@chakra-ui/react";
import Chart from "react-apexcharts";
import axios from "../../../lib/axios";

const WeeklyAttendance = ({ tahunAjaranId }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const textColor = useColorModeValue("gray.800", "white");
  const labelColor = useColorModeValue("#333", "#eee");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("/attendance/weekly", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            tahun_ajaran_id: tahunAjaranId,
          },
        });
        setData(res.data || []);
      } catch (err) {
        console.error("Gagal memuat data kehadiran:", err);
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    if (tahunAjaranId) fetchData();
  }, [tahunAjaranId]);

  const categories = data.map((item) => item.hari);
  const hadirData = data.map((item) => item.hadir);
  const izinData = data.map((item) => item.izin);
  const alphaData = data.map((item) => item.alpha);
  const totalData = data.map((item) => item.hadir + item.izin + item.alpha);

  const chartOptions = {
    chart: {
      type: "bar",
      stacked: true,
      toolbar: { show: false },
    },
    plotOptions: {
      bar: {
        borderRadius: 8,
        columnWidth: "55%",
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (val, opts) =>
        opts.seriesIndex === 2 ? `Total: ${totalData[opts.dataPointIndex]}` : "",
      style: {
        fontSize: "12px",
        fontWeight: "bold",
        colors: ["#000"],
      },
      offsetY: -10,
    },
    xaxis: {
      categories,
      labels: {
        style: {
          fontSize: "13px",
          fontWeight: 500,
          colors: labelColor,
        },
      },
    },
    yaxis: {
      title: {
        text: "Jumlah Siswa",
        style: {
          fontSize: "14px",
          fontWeight: "bold",
          color: labelColor,
        },
      },
      labels: {
        style: {
          color: labelColor,
        },
      },
    },
    legend: {
      position: "top",
      horizontalAlign: "right",
      labels: {
        colors: labelColor,
      },
    },
    colors: ["#00E396", "#FEB019", "#FF4560"],
    tooltip: {
      shared: true,
      intersect: false,
      y: {
        formatter: (val) => `${val} siswa`,
      },
    },
    grid: {
      borderColor: "#e0e0e0",
      strokeDashArray: 4,
    },
    noData: {
      text: "Belum ada data",
      align: "center",
      verticalAlign: "middle",
      style: {
        color: textColor,
        fontSize: "16px",
      },
    },
  };

  const series = [
    { name: "Hadir", data: hadirData },
    { name: "Izin", data: izinData },
    { name: "Alpha", data: alphaData },
  ];

  return (
    <Box
      p={5}
      bg={useColorModeValue("white", "gray.800")}
      rounded="2xl"
      shadow="md"
      minH="350px"
      display="flex"
      flexDirection="column"
    >
      <Text fontSize="xl" fontWeight="bold" color={textColor} mb={4}>
        📅 Statistik Kehadiran Mingguan
      </Text>

      {loading ? (
        <Center flexGrow={1}>
          <Spinner size="lg" />
        </Center>
      ) : (
        <Box flexGrow={1}>
          <Chart
            options={chartOptions}
            series={series}
            type="bar"
            height={320}
            width="100%"
          />
        </Box>
      )}
    </Box>
  );
};

export default WeeklyAttendance;
