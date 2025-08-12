// src/api/api.js

import axios from 'axios';

const API_URL = 'http://localhost:8000/api';  // Ganti dengan URL API kamu

// Fungsi untuk melakukan GET request
export const fetchData = async (endpoint) => {
  try {
    const response = await axios.get(`${API_URL}/${endpoint}`);
    return response.data;
  } catch (error) {
    if (error.response) {
      // Response dari server dengan status selain 2xx
      console.error("Error response:", error.response.data);
      console.error("Error status:", error.response.status);
      throw new Error(error.response.data.message || 'Terjadi kesalahan pada server');
    } else if (error.request) {
      // Tidak ada response (mungkin masalah jaringan)
      console.error("Error request:", error.request);
      throw new Error('Tidak dapat menghubungi server. Periksa koneksi internet Anda.');
    } else {
      // Error lain
      console.error("Error message:", error.message);
      throw new Error('Terjadi kesalahan pada aplikasi');
    }
  }
};

// Fungsi untuk melakukan POST request (menambahkan data)
export const postData = async (endpoint, data) => {
  try {
    const token = localStorage.getItem('token');  // pastikan token sudah disimpan di localStorage
    if (!token) {
      throw new Error('Token tidak ditemukan. Harap login terlebih dahulu.');
    }

    const response = await axios.post(`${API_URL}/${endpoint}`, data, {
      headers: {
        Authorization: `Bearer ${token}`, // Kirim token dalam header Authorization
      },
    });
    return response.data;  // Kembalikan data dari server
  } catch (error) {
    if (error.response) {
      console.error("Error response:", error.response.data);
      console.error("Error status:", error.response.status);
      throw new Error(error.response.data.message || 'Gagal menambahkan data');
    } else if (error.request) {
      console.error("Error request:", error.request);
      throw new Error('Tidak dapat menghubungi server. Periksa koneksi internet Anda.');
    } else {
      console.error("Error message:", error.message);
      throw new Error('Terjadi kesalahan pada aplikasi');
    }
  }
};

// Fungsi untuk melakukan PUT request (update data)
export const updateData = async (endpoint, data) => {
  try {
    const response = await axios.put(`${API_URL}/${endpoint}`, data);
    return response.data;
  } catch (error) {
    if (error.response) {
      console.error("Error response:", error.response.data);
      console.error("Error status:", error.response.status);
      throw new Error(error.response.data.message || 'Gagal memperbarui data');
    } else if (error.request) {
      console.error("Error request:", error.request);
      throw new Error('Tidak dapat menghubungi server. Periksa koneksi internet Anda.');
    } else {
      console.error("Error message:", error.message);
      throw new Error('Terjadi kesalahan pada aplikasi');
    }
  }
};

// Fungsi untuk melakukan DELETE request (menghapus data)
export const deleteData = async (endpoint) => {
  try {
    const response = await axios.delete(`${API_URL}/${endpoint}`);
    return response.data;
  } catch (error) {
    if (error.response) {
      console.error("Error response:", error.response.data);
      console.error("Error status:", error.response.status);
      throw new Error(error.response.data.message || 'Gagal menghapus data');
    } else if (error.request) {
      console.error("Error request:", error.request);
      throw new Error('Tidak dapat menghubungi server. Periksa koneksi internet Anda.');
    } else {
      console.error("Error message:", error.message);
      throw new Error('Terjadi kesalahan pada aplikasi');
    }
  }
};
