import React from "react";
import Chart from "react-apexcharts";
import { Box, Text, Center } from "@chakra-ui/react";

const DonutChart = ({ chartData, chartOptions }) => {
  const labels = chartData?.labels || [];
  const series = chartData?.datasets?.[0]?.data || [];
  const dataset = chartData?.datasets?.[0] || {};

  // Cek apakah data valid untuk ditampilkan
  const isValid = labels.length > 0 && series.length > 0;

  const options = {
    labels,
    colors: dataset.backgroundColor || [
      "#4F46E5", "#9333EA", "#F59E0B", "#10B981", "#EF4444",
      "#3B82F6", "#A855F7", "#06B6D4", "#F43F5E", "#84CC16", "#FB923C",
    ],
    legend: {
      position: "bottom",
      fontSize: "14px",
      labels: {
        colors: "#4A5568", // Chakra gray.600
      },
      markers: {
        radius: 12,
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (val) => `${val.toFixed(1)}%`,
      style: {
        fontSize: "14px",
        fontWeight: "bold",
      },
    },
    tooltip: {
      y: {
        formatter: (val) => `${val.toFixed(1)}`,
      },
    },
    stroke: {
      show: true,
      width: 2,
      colors: ["#fff"],
    },
    plotOptions: {
      pie: {
        donut: {
          size: "70%",
          labels: {
            show: true,
            name: {
              show: true,
              fontSize: "16px",
              fontWeight: 600,
              color: "#4A5568",
              offsetY: -10,
            },
            value: {
              show: true,
              fontSize: "20px",
              fontWeight: 700,
              color: "#2D3748", // Chakra gray.800
              formatter: function (val) {
                return `${parseFloat(val).toFixed(1)}%`;
              },
            },
            total: {
              show: true,
              label: dataset.label || "Total",
              fontSize: "14px",
              color: "#A0AEC0", // Chakra gray.400
              formatter: function (w) {
                const sum = w.globals.seriesTotals.reduce((a, b) => a + b, 0);
                return `${sum} siswa`;
              },
            },
          },
        },
      },
    },
    ...chartOptions, // boleh override kalau ada
  };

  return (
    <Box width="100%" minH="280px">
      {isValid ? (
        <Chart
          options={options}
          series={series}
          type="donut"
          width="100%"
          height="280px"
        />
      ) : (
        <Center minH="280px">
          <Text fontSize="md" color="gray.500">
            Tidak ada data untuk ditampilkan.
          </Text>
        </Center>
      )}
    </Box>
  );
};

export default DonutChart;
