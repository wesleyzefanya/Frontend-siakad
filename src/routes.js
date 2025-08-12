import {
  MdBarChart,
  MdPerson,
  MdHome,
  MdLock,
  MdSchool,
  MdGroup,
  MdClass,
  MdSchedule,
  MdSecurity,
  MdAssessment,
} from 'react-icons/md';

// ==========================
// Auth View
// ==========================
import SignInCentered from 'views/auth/signIn';

// ==========================
// Admin Views
// ==========================
import Dashboard from 'views/admin/dashboard';
import ManageGuru from 'views/admin/manageGuru';
import ManageSiswa from 'views/admin/manageSiswa';
import ManageKelas from 'views/admin/manageKelas';
import ManageJadwal from 'views/admin/manageJadwal';
import ManageNilai from 'views/admin/manageNilai';
import ManageDataAdmin from 'views/admin/manageDataAdmin';
import RekapPresensi from 'views/admin/rekapPresensi'; 
import ManageMengajar from 'views/admin/managePengajar/ManageMengajar';
// ✅ tambahkan ini

// ==========================
// Guru (Lama) Views
// ==========================
import GuruDashboard from 'views/guru/GuruDashboard';
import GuruManageNilai from 'views/guru/manageNilai';
import ManageDataSiswa from 'views/guru/manageDataSiswa';
import ManagePresensi from 'views/guru/managePresensi';

// ==========================
// Guru1 (Baru) Views
// ==========================
import Guru1Dashboard from 'views/guru1/Dashboard';
import Guru1ManageDataSiswa from 'views/guru1/manageDataSiswa';
import Guru1ManageNilai from 'views/guru1/manageNilai';
import ViewDataPribadiGuru from 'views/guru1/ViewDataPribadiGuru';
import Guru1ManagePresensi from 'views/guru1/managePresensi';
import ManageNilaiBatchGuru from 'views/guru1/ManageNilaiBatchGuru';

// ==========================
// Siswa Views
// ==========================
import SiswaDashboard from 'views/siswa/Dashboard';
import ViewNilaiSMP from 'views/siswa/ViewNilaiSMP';
import ViewJadwal from 'views/siswa/ViewJadwal';
import ViewDataPribadi from 'views/siswa/ViewDataPribadi';
import ViewPresensi from 'views/siswa/ViewPresensi';

const routes = [
  // ============ Auth ============
  {
    name: 'Sign In',
    layout: '/auth',
    path: '/sign-in',
    icon: MdLock,
    component: <SignInCentered />,
  },

  // ============ Admin ============
  {
    name: 'Dashboard',
    layout: '/admin',
    path: '/dashboard',
    roles: ['admin'],
    icon: MdHome,
    component: <Dashboard />,
  },
  {
    name: 'Kelola Data Guru',
    layout: '/admin',
    path: '/manage-guru',
    roles: ['admin'],
    icon: MdSchool,
    component: <ManageGuru />,
  },
  {
    name: 'Kelola Data Siswa',
    layout: '/admin',
    path: '/manage-siswa',
    roles: ['admin'],
    icon: MdGroup,
    component: <ManageSiswa />,
  },
  {
    name: 'Kelola Data Kelas',
    layout: '/admin',
    path: '/manage-kelas',
    roles: ['admin'],
    icon: MdClass,
    component: <ManageKelas />,
  },
  {
    name: 'Kelola Jadwal Pelajaran',
    layout: '/admin',
    path: '/manage-jadwal',
    roles: ['admin'],
    icon: MdSchedule,
    component: <ManageJadwal />,
  },
 
  {
    name: 'Kelola Nilai Siswa',
    layout: '/admin',
    path: '/manage-nilai',
    roles: ['admin'],
    icon: MdBarChart,
    component: <ManageNilai />,
  },
  {
    name: 'Rekap Presensi',
    layout: '/admin',
    path: '/rekap-presensi',
    roles: ['admin'],
    icon: MdAssessment, // kamu bisa ganti ke icon lain kalau mau
    component: <RekapPresensi />,
  },
  {
  name: 'Kelola Pengajaran',
  layout: '/admin',
  path: '/manage-mengajar',
  roles: ['admin'],
  icon: MdSchool,
  component: <ManageMengajar />,
},

  {
    name: 'Profil Admin',
    layout: '/admin',
    path: '/manage-data-admin',
    roles: ['admin'],
    icon: MdPerson,
    component: <ManageDataAdmin />,
  },

  // ============ Guru (lama) ============
  {
    name: 'Dashboard Guru',
    layout: '/guru',
    path: '/dashboard',
    roles: ['guru'],
    icon: MdHome,
    component: <GuruDashboard />,
  },
  {
    name: 'Kelola Nilai',
    layout: '/guru',
    path: '/manage-nilai',
    roles: ['guru'],
    icon: MdBarChart,
    component: <GuruManageNilai />,
  },
  {
    name: 'Kelola Data Siswa',
    layout: '/guru',
    path: '/manage-data-siswa',
    roles: ['guru'],
    icon: MdGroup,
    component: <ManageDataSiswa />,
  },
  {
    name: 'Kelola Presensi',
    layout: '/guru',
    path: '/manage-presensi',
    roles: ['guru'],
    icon: MdSchedule,
    component: <ManagePresensi />,
  },

  // ============ Guru1 (baru) ============
  {
    name: 'Dashboard Guru',
    layout: '/guru1',
    path: '/dashboard',
    roles: ['guru'],
    icon: MdHome,
    component: <Guru1Dashboard />,
  },
  {
    name: 'Kelola Data Siswa',
    layout: '/guru1',
    path: '/manage-data-siswa',
    roles: ['guru'],
    icon: MdGroup,
    component: <Guru1ManageDataSiswa />,
  },
  {
    name: 'Kelola Nilai',
    layout: '/guru1',
    path: '/manage-nilai',
    roles: ['guru'],
    icon: MdBarChart,
    component: <Guru1ManageNilai />,
  },
  {
  name: 'Input Nilai Batch',
  layout: '/guru1',
  path: '/manage-nilai-batch',
  roles: ['guru'],
  icon: MdBarChart,
  component: <ManageNilaiBatchGuru />,
},
  {
    name: 'Profil Guru',
    layout: '/guru1',
    path: '/view-data-pribadi',
    roles: ['guru'],
    icon: MdPerson,
    component: <ViewDataPribadiGuru />,
  },
  {
    name: 'Kelola Presensi',
    layout: '/guru1',
    path: '/manage-presensi',
    roles: ['guru'],
    icon: MdSchedule,
    component: <Guru1ManagePresensi />,
  },
  

  // ============ Siswa ============
  {
    name: 'Dashboard Siswa',
    layout: '/siswa',
    path: '/dashboard',
    roles: ['siswa'],
    icon: MdHome,
    component: <SiswaDashboard />,
  },
  {
    name: 'Profil Siswa',
    layout: '/siswa',
    path: '/view-data-pribadi',
    roles: ['siswa'],
    icon: MdPerson,
    component: <ViewDataPribadi />,
  },
  {
    name: 'Lihat Nilai',
    layout: '/siswa',
    path: '/view-nilai',
    roles: ['siswa'],
    icon: MdBarChart,
    component: <ViewNilaiSMP />,
  },
  {
    name: 'Lihat Jadwal',
    layout: '/siswa',
    path: '/view-jadwal',
    roles: ['siswa'],
    icon: MdSchedule,
    component: <ViewJadwal />,
  },
  {
    name: 'Lihat Presensi',
    layout: '/siswa',
    path: '/view-presensi',
    roles: ['siswa'],
    icon: MdSchedule,
    component: <ViewPresensi />,
  },
];

export default routes;
