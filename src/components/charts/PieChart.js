// components/charts/PieChart.js
import React from "react";
import ReactApexChart from "react-apexcharts";

const parseSize = (size) => {
  if (typeof size === "string" && size.endsWith("%")) {
    // Convert percentage to number (e.g., "55%" -> 55)
    return parseInt(size.replace("%", ""), 10);
  }
  if (typeof size === "string") {
    // Try to parse as number
    const num = parseInt(size, 10);
    if (!isNaN(num)) return num;
  }
  return size;
};

const PieChart = ({ chartData, chartOptions, width = "100%", height = "55%", ...rest }) => {
  // Removed key prop to avoid maximum call stack size exceeded error

  return (
    <ReactApexChart
      options={chartOptions}
      series={chartData}
      type="pie"
      width={parseSize(width)}
      height={parseSize(height)}
      {...rest}
    />
  );
};

export default PieChart;
