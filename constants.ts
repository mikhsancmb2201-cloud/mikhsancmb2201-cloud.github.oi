
import { User, UserRole, ScheduleItem, Announcement, Grade, Attendance, SPPPayment, LabLoan, LetterRequest } from './types';

// Mock Users (Login Accounts)
export const MOCK_USERS: User[] = [
  // ADMIN
  {
    id: 'admin1',
    username: '1234', // User: 1234
    password: '1234', // Pass: 1234
    name: 'Jamil',
    role: UserRole.ADMIN,
    avatar: 'https://ui-avatars.com/api/?name=Jamil&background=0D8ABC&color=fff'
  },
  // GURU
  {
    id: 'guru1',
    username: '2201',
    nip: '2201', // NIP: 2201
    password: '1234', // Pass: 1234
    name: 'Budi',
    role: UserRole.TEACHER,
    avatar: 'https://ui-avatars.com/api/?name=Budi&background=random'
  },
  {
    id: 'guru2',
    username: '2202',
    nip: '2202', // NIP: 2202
    password: '1234', // Pass: 1234
    name: 'Dodo',
    role: UserRole.TEACHER,
    avatar: 'https://ui-avatars.com/api/?name=Dodo&background=random'
  },
  // SISWA
  {
    id: 'siswa1',
    username: '2401',
    nisn: '2401', // NISN: 2401
    password: '1234', // Pass: 1234
    name: 'Ikhsan',
    role: UserRole.STUDENT,
    major: 'Teknik Komputer Jaringan',
    class: 'XII TKJ 1',
    avatar: 'https://ui-avatars.com/api/?name=Ikhsan&background=random'
  },
  {
    id: 'siswa2',
    username: '2402',
    nisn: '2402',
    password: '1234',
    name: 'Akbar',
    role: UserRole.STUDENT,
    major: 'Teknik Komputer Jaringan',
    class: 'XII TKJ 1',
    avatar: 'https://ui-avatars.com/api/?name=Akbar&background=random'
  },
  {
    id: 'siswa3',
    username: '2403',
    nisn: '2403',
    password: '1234',
    name: 'Arya',
    role: UserRole.STUDENT,
    major: 'Teknik Komputer Jaringan',
    class: 'XII TKJ 1',
    avatar: 'https://ui-avatars.com/api/?name=Arya&background=random'
  },
  {
    id: 'siswa4',
    username: '2404',
    nisn: '2404',
    password: '1234',
    name: 'Faiz',
    role: UserRole.STUDENT,
    major: 'Teknik Komputer Jaringan',
    class: 'XII TKJ 1',
    avatar: 'https://ui-avatars.com/api/?name=Faiz&background=random'
  },
  {
    id: 'siswa5',
    username: '2405',
    nisn: '2405',
    password: '1234',
    name: 'Frederik',
    role: UserRole.STUDENT,
    major: 'Teknik Komputer Jaringan',
    class: 'XII TKJ 1',
    avatar: 'https://ui-avatars.com/api/?name=Frederik&background=random'
  },
  {
    id: 'siswa6',
    username: '2406',
    nisn: '2406',
    password: '1234',
    name: 'Bayu',
    role: UserRole.STUDENT,
    major: 'Teknik Komputer Jaringan',
    class: 'XII TKJ 1',
    avatar: 'https://ui-avatars.com/api/?name=Bayu&background=random'
  }
];

// Initial Students List for State (Matches the Students in MOCK_USERS)
export const INITIAL_STUDENTS: User[] = MOCK_USERS.filter(u => u.role === UserRole.STUDENT);

// Mock Schedule - Expanded for "Final Version" feel
export const MOCK_SCHEDULE: ScheduleItem[] = [
  { 
    id: 1, 
    day: 'Senin', 
    subject: 'Upacara Bendera', 
    time: '07:00 - 08:00', 
    room: 'Lapangan', 
    teacher: 'Semua Guru', 
    className: 'XII TKJ 1' 
  },
  { 
    id: 2, 
    day: 'Senin', 
    subject: 'Administrasi Infrastruktur Jaringan', 
    time: '08:15 - 10:15', 
    room: 'Lab TKJ 1', 
    teacher: 'Budi', 
    className: 'XII TKJ 1' 
  },
  { 
    id: 3, 
    day: 'Selasa', 
    subject: 'Pemrograman Dasar', 
    time: '08:00 - 10:00', 
    room: 'Lab Komputer', 
    teacher: 'Dodo', 
    className: 'XII TKJ 1' 
  },
  { 
    id: 4, 
    day: 'Jumat', 
    subject: 'Senam Pagi & Kebersihan', 
    time: '07:00 - 08:00', 
    room: 'Lapangan', 
    teacher: 'Kesiswaan', 
    className: 'XII TKJ 1' 
  },
];

// Mock Announcements
export const MOCK_ANNOUNCEMENTS: Announcement[] = [
  { id: 1, title: 'Ujian Kompetensi Kejuruan (UKK)', content: 'Pelaksanaan UKK akan dimulai pada tanggal 15 Mei 2024. Harap persiapkan diri.', date: '2024-04-20', type: 'alert' },
  { id: 2, title: 'Libur Hari Raya', content: 'Libur Idul Fitri dimulai dari tanggal 8 April hingga 15 April 2024.', date: '2024-04-01', type: 'info' },
  { id: 3, title: 'Porseni Sekolah', content: 'Pekan Olahraga dan Seni akan diadakan minggu depan. Daftarkan kelasmu!', date: '2024-03-25', type: 'event' },
];

// Mock Grades (Sample data linked to Ikhsan - siswa1)
export const MOCK_GRADES: Grade[] = [
  { id: 1, studentId: 'siswa1', subject: 'Administrasi Infrastruktur Jaringan', assignment: 85, midExam: 80, finalExam: 88, finalScore: 85, letter: 'A' },
  { id: 2, studentId: 'siswa1', subject: 'Bahasa Indonesia', assignment: 90, midExam: 85, finalExam: 82, finalScore: 85, letter: 'A' },
  { id: 3, studentId: 'siswa1', subject: 'Matematika', assignment: 75, midExam: 70, finalExam: 72, finalScore: 72, letter: 'B' },
];

// Mock Attendance (Sample data linked to Ikhsan - siswa1)
export const MOCK_ATTENDANCE: Attendance[] = [
  { id: 1, date: '2024-05-01', time: '07:00', studentId: 'siswa1', studentName: 'Ikhsan', status: 'Hadir', className: 'XII TKJ 1', subject: 'Administrasi Infrastruktur Jaringan' },
  { id: 2, date: '2024-05-02', time: '07:15', studentId: 'siswa1', studentName: 'Ikhsan', status: 'Hadir', className: 'XII TKJ 1', subject: 'Bahasa Indonesia' },
];

// --- MOCK ADMINISTRATION DATA ---

export const MOCK_SPP: SPPPayment[] = [
  { id: 'spp1', studentId: 'siswa1', studentName: 'Ikhsan', date: '2024-01-10', month: 'Januari 2024', amount: 150000, status: 'Lunas', recorderName: 'Jamil' },
  { id: 'spp2', studentId: 'siswa1', studentName: 'Ikhsan', date: '2024-02-12', month: 'Februari 2024', amount: 150000, status: 'Lunas', recorderName: 'Jamil' },
];

export const MOCK_LAB_LOANS: LabLoan[] = [
  { id: 'l1', itemName: 'Kunci L Set', borrowerName: 'Ikhsan', borrowDate: '2024-05-20', status: 'Dipinjam', condition: 'Baik', teacherName: 'Budi' },
  { id: 'l2', itemName: 'Multimeter Digital', borrowerName: 'Akbar', borrowDate: '2024-05-18', returnDate: '2024-05-19', status: 'Dikembalikan', condition: 'Baik', teacherName: 'Budi' },
];

export const MOCK_LETTERS: LetterRequest[] = [
  { id: 'let1', studentId: 'siswa1', studentName: 'Ikhsan', type: 'Surat Keterangan Sakit', date: '2024-05-03', description: 'Demam tinggi, istirahat 3 hari.', status: 'Selesai' },
];
