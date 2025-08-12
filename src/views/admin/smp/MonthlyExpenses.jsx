import React, { useEffect, useState } from "react";
import { Box, Text, useColorModeValue } from "@chakra-ui/react";
import Chart from "react-apexcharts";
import axios from "../../../lib/axios";

const AverageGradePerSubject = () => {
  const [data, setData] = useState([]);
  const textColor = useColorModeValue("secondaryGray.900", "white");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get("/admin/statistik/rata-rata-nilai-mapel", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setData(response.data);
      } catch (error) {
        console.error("Error fetching average grades:", error);
      }
    };

    fetchData();
  }, []);

  const chartOptions = {
    chart: {
      type: "bar",
    },
    xaxis: {
      categories: data.map((item) => item.mapel),
    },
    yaxis: {
      title: { text: "Rata-rata Nilai" },
      max: 100,
    },
    colors: ["#3182CE"],
  };

  const chartSeries = [
    {
      name: "Nilai Rata-rata",
      data: data.map((item) => item.rata_rata),
    },
  ];

  return (
    <Box>
      <Text fontSize="xl" fontWeight="bold" mb={4} color={textColor}>
        Rata-rata Nilai per Mata Pelajaran
      </Text>
      <Chart options={chartOptions} series={chartSeries} type="bar" height={300} />
    </Box>
  );
};

export default AverageGradePerSubject;
