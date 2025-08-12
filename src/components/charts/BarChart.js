import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import Chart from "react-apexcharts";
import isEqual from "lodash.isequal";

const BarChart = ({ chartData, chartOptions, width = "100%", height = 350 }) => {
  const [options, setOptions] = useState(chartOptions || {});
  const [series, setSeries] = useState(chartData || []);

  useEffect(() => {
    if (!isEqual(chartData, series)) {
      setSeries(chartData || []);
    }
    if (!isEqual(chartOptions, options)) {
      setOptions(chartOptions || {});
    }
  }, [chartData, chartOptions]);

  return (
    <Chart
      options={{
        chart: {
          type: "bar",
          stacked: true,
          toolbar: { show: false },
        },
        plotOptions: {
          bar: {
            borderRadius: 6,
            columnWidth: "40%",
          },
        },
        dataLabels: {
          enabled: true,
          style: {
            fontSize: '12px',
          },
        },
        stroke: {
          show: true,
          width: 1,
          colors: ["#fff"],
        },
        xaxis: {
          labels: {
            rotate: -45,
            style: {
              fontSize: '11px',
            },
          },
        },
        yaxis: {
          title: {
            text: "Jumlah",
          },
          labels: {
            style: {
              fontSize: '11px',
            },
          },
        },
        legend: {
          position: "top",
          horizontalAlign: "center",
        },
        fill: {
          opacity: 1,
        },
        colors: chartOptions?.colors || ["#4CAF50", "#F44336", "#FF9800"],
        ...chartOptions,
      }}
      series={Array.isArray(series) ? series : [series]}
      type="bar"
      width={width}
      height={height}
    />
  );
};

BarChart.propTypes = {
  chartData: PropTypes.oneOfType([PropTypes.array, PropTypes.object]),
  chartOptions: PropTypes.object,
  width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  height: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

export default BarChart;
