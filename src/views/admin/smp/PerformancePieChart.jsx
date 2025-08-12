import { Box, Flex, Text, Select, useColorModeValue } from "@chakra-ui/react";
import Card from "components/card/Card.js";
import PieChart from "components/charts/PieChart";
import React from "react";
import { VSeparator } from "components/separator/Separator";

// Data performa siswa (SMP)
const pieChartDataPerformance = [70, 20, 10]; // Ubah menjadi array angka sesuai format ApexCharts

const pieChartOptionsPerformance = {
  chart: {
    type: 'pie',
  },
  labels: ["Passed", "Failed", "Absent"],
  legend: {
    show: true,
    position: 'right',
    offsetY: 0,
    height: 230,
  },
  responsive: [
    {
      breakpoint: 1024,
      options: {
        chart: {
          width: 300,
        },
        legend: {
          position: 'bottom',
          height: 100,
        },
      },
    },
    {
      breakpoint: 480,
      options: {
        chart: {
          width: 300,
        },
        legend: {
          position: "bottom",
          height: 80,
        },
      },
    },
  ],
  // Removed maintainAspectRatio as it is not a valid ApexCharts option
};

export default function PerformancePieChart(props) {
  const { ...rest } = props;

  const textColor = useColorModeValue("secondaryGray.900", "white");
  const cardColor = useColorModeValue("white", "navy.700");
  const cardShadow = useColorModeValue(
    "0px 18px 40px rgba(112, 144, 176, 0.12)",
    "unset"
  );

  return (
    <Card p="30px" align="center" direction="column" w="100%" {...rest}>
      <Flex
        px={{ base: "10px", "2xl": "10px" }}
        justifyContent="space-between"
        alignItems="center"
        w="100%"
        mb="8px"
      >
        <Text color={textColor} fontSize="md" fontWeight="600" mt="4px">
          Student Performance
        </Text>
        <Select
          fontSize="sm"
          variant="subtle"
          defaultValue="monthly"
          width="unset"
          fontWeight="700"
        >
          <option value="daily">Daily</option>
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
        </Select>
      </Flex>

      <PieChart
        h="250px"
        w="100%"
        chartData={pieChartDataPerformance}
        chartOptions={pieChartOptionsPerformance}
      />

      <Card
        bg={cardColor}
        flexDirection="row"
        boxShadow={cardShadow}
        w="50%"
        p="15px"
        px="20px"
        mt="15px"
        mx="auto"
      >
        <Flex direction="column" py="5px">
          <Flex align="center">
            <Box h="8px" w="8px" bg="#4A90E2" borderRadius="20%" me="4px" />
            <Text fontSize="xs" color="secondaryGray.600" fontWeight="700" mb="5px">
              Passed
            </Text>
          </Flex>
          <Text fontSize="lg" color={textColor} fontWeight="700">
            70%
          </Text>
        </Flex>
        <VSeparator mx={{ base: "60px", xl: "60px", "2xl": "60px" }} />
        <Flex direction="column" py="5px" me="10px">
          <Flex align="center">
            <Box h="8px" w="8px" bg="#FF6B6B" borderRadius="50%" me="4px" />
            <Text fontSize="xs" color="secondaryGray.600" fontWeight="700" mb="5px">
              Failed
            </Text>
          </Flex>
          <Text fontSize="lg" color={textColor} fontWeight="700">
            20%
          </Text>
        </Flex>
        <VSeparator mx={{ base: "60px", xl: "60px", "2xl": "60px" }} />
        <Flex direction="column" py="5px" me="10px">
          <Flex align="center">
            <Box h="8px" w="8px" bg="#FFD93D" borderRadius="50%" me="4px" />
            <Text fontSize="xs" color="secondaryGray.600" fontWeight="700" mb="5px">
              Absent
            </Text>
          </Flex>
          <Text fontSize="lg" color={textColor} fontWeight="700">
            10%
          </Text>
        </Flex>
      </Card>
    </Card>
  );
}
