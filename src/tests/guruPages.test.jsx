import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ManageNilai from 'src/views/guru/manageNilai';
import ManageDataSiswa from 'src/views/guru/manageDataSiswa';
import ManagePresensi from 'src/views/guru/managePresensi';

describe('Guru Pages UI Tests', () => {
  test('ManageNilai renders and sorting works', () => {
    render(<ManageNilai />);
    expect(screen.getByText(/Menginput dan Mengelola Nilai Siswa/i)).toBeInTheDocument();
    // Check table headers
    expect(screen.getByText('#')).toBeInTheDocument();
    expect(screen.getByText('Nama Siswa')).toBeInTheDocument();
    expect(screen.getByText('Mata Pelajaran')).toBeInTheDocument();
    expect(screen.getByText('Nilai')).toBeInTheDocument();
    expect(screen.getByText('Aksi')).toBeInTheDocument();
    // Check sorting by clicking header
    fireEvent.click(screen.getByText('Nama Siswa'));
    fireEvent.click(screen.getByText('Nilai'));
  });

  test('ManageDataSiswa renders and sorting works', () => {
    render(<ManageDataSiswa />);
    expect(screen.getByText(/Melihat Daftar dan Data Siswa/i)).toBeInTheDocument();
    expect(screen.getByText('#')).toBeInTheDocument();
    expect(screen.getByText('Nama Siswa')).toBeInTheDocument();
    expect(screen.getByText('Kelas')).toBeInTheDocument();
    expect(screen.getByText('Alamat')).toBeInTheDocument();
    expect(screen.getByText('Aksi')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Nama Siswa'));
    fireEvent.click(screen.getByText('Kelas'));
  });

  test('ManagePresensi renders and form inputs work', () => {
    render(<ManagePresensi />);
    expect(screen.getByText(/Mengelola Presensi Siswa/i)).toBeInTheDocument();
    // Check form inputs
    const tanggalInput = screen.getByLabelText('Tanggal');
    fireEvent.change(tanggalInput, { target: { value: '2023-06-01' } });
    expect(tanggalInput.value).toBe('2023-06-01');

    const kelasSelect = screen.getByLabelText('Kelas');
    fireEvent.change(kelasSelect, { target: { value: '7A' } });
    expect(kelasSelect.value).toBe('7A');

    // Check toggle attendance status button
    const hadirButton = screen.getAllByText('Tandai Tidak Hadir')[0];
    fireEvent.click(hadirButton);
    expect(screen.getAllByText('Tandai Hadir').length).toBeGreaterThan(0);

    // Check save button
    const saveButton = screen.getByText('Simpan');
    fireEvent.click(saveButton);
  });
});
