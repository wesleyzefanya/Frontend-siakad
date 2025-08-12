import React, { useEffect, useState } from 'react';
import BarChart from 'components/charts/BarChart';
import axios from 'axios';
import { useAuth } from 'contexts/AuthContext';

export default function PerformanceBarChart() {
  const [data, setData] = useState([]);
  const [categories, setCategories] = useState([]);
  const { token } = useAuth();

  useEffect(() => {
    const fetchNilai = async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/siswa/rata-rata-nilai', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        setCategories(res.data.semester);
        setData(res.data.rata_rata_nilai);
      } catch (error) {
        console.error('Gagal fetch nilai:', error);
      }
    };

    fetchNilai();
  }, [token]);

  const chartOptions = {
    chart: {
      id: 'rata-rata-nilai',
      toolbar: { show: false },
    },
    title: {
      text: 'Rata-Rata Nilai per Semester',
      align: 'center',
      style: {
        fontSize: '16px',
        fontWeight: 'bold',
      },
    },
    xaxis: {
      categories: categories,
    },
    yaxis: {
      min: 0,
      max: 100,
      tickAmount: 5,
      title: {
        text: 'Rata-Rata Nilai',
      },
    },
    colors: ['#38A169'],
    plotOptions: {
      bar: {
        borderRadius: 6,
        columnWidth: '50%',
      },
    },
    dataLabels: {
      enabled: true,
      style: {
        colors: ['#333'],
        fontWeight: 'bold',
      },
    },
    tooltip: {
      y: {
        formatter: (val) => `${val} poin`,
      },
    },
    legend: { show: false },
    grid: { borderColor: '#e7e7e7' },
  };

  const chartData = [
    {
      name: 'Rata-Rata Nilai',
      data: data,
    },
  ];

  return <BarChart chartData={chartData} chartOptions={chartOptions} />;
}
