Rencana Perbaikan Error "Cannot read properties of undefined (reading 'node')" pada ApexCharts:

1. Perbaiki Komponen PieChart.js:
   - Ubah props `width` dan `height` yang saat ini berupa string dengan persentase (misal "100%", "55%") menjadi angka dalam satuan pixel.
   - Contoh: ubah "100%" menjadi 300 (atau ukuran pixel yang sesuai).
   - Hal ini karena ApexCharts mengharapkan nilai numerik untuk width dan height, bukan string dengan unit %.

2. Perbaiki Opsi Chart di PerformancePieChart.jsx:
   - Pada properti `responsive` di `chartOptions`, ubah nilai `width` dari string menjadi angka.
   - Contoh: ubah `'100%'` menjadi `300` atau nilai pixel yang sesuai.

3. Tambahkan Properti `key` pada Komponen PieChart:
   - Saat menggunakan PieChart, tambahkan properti `key` yang unik berdasarkan data chart.
   - Ini untuk memastikan komponen di-remount saat data berubah, menghindari referensi DOM yang sudah tidak ada.

4. Periksa Penggunaan Conditional Rendering:
   - Pastikan tidak ada kondisi rendering yang menyebabkan komponen chart di-unmount secara tidak tepat.
   - Jika ada, atur agar unmount dan mount komponen dilakukan dengan benar.

5. Uji Coba Setelah Perbaikan:
   - Jalankan aplikasi dan pastikan error tidak muncul lagi.
   - Periksa juga apakah chart tampil dengan benar.

Catatan Tambahan:
- Warning tentang kebab-case pada CSS kemungkinan berasal dari penggunaan properti CSS dengan tanda hubung (-) di objek style JS.
- Pastikan semua properti CSS di objek style menggunakan camelCase, misal `backgroundColor` bukan `background-color`.
- Jika warning masih muncul, lakukan pencarian di kode untuk properti CSS yang menggunakan tanda hubung dan ubah ke camelCase.

Silakan konfirmasi jika Anda ingin saya lanjutkan dengan implementasi perbaikan ini.
