
export enum UserRole {
  ADMIN = 'admin',
  TEACHER = 'guru',
  STUDENT = 'siswa'
}

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  password?: string; // Added password for mock authentication
  avatar?: string;
  major?: string; // Jurusan (e.g., TKJ, Otomotif) for students
  nip?: string; // For teachers
  nisn?: string; // For students
  class?: string; // For listing students in a class
}

export interface ScheduleItem {
  id: number;
  day: string;
  subject: string;
  time: string;
  room: string;
  teacher: string;
  className: string;
}

export interface Grade {
  id: number;
  studentId: string;
  subject: string;
  assignment: number; // Tugas
  midExam: number; // UTS
  finalExam: number; // UAS
  finalScore: number; // Nilai Akhir
  letter: string; // Grade Huruf
}

export interface Attendance {
  id: number;
  date: string;
  time: string; // Added to track exact time of check-in
  studentId: string;
  studentName: string;
  subject: string; // Linked to subject
  status: 'Hadir' | 'Sakit' | 'Izin' | 'Alfa';
  className: string;
  sessionId?: string; // Link to specific session
}

export interface AttendanceSession {
  id: string;
  teacherId: string;
  teacherName: string;
  subject: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  isActive: boolean;
  className: string; // Target class
}

// Deprecated in favor of Sessions, but kept for compatibility if needed
export interface AttendanceConfig {
  openTime: string;
  closeTime: string;
  isEnabled: boolean;
}

export interface Announcement {
  id: number;
  title: string;
  content: string;
  date: string;
  type: 'info' | 'alert' | 'event';
}

// --- NEW ADMINISTRATION TYPES ---

export interface SPPPayment {
  id: string;
  studentId: string;
  studentName: string;
  date: string;
  month: string; // e.g., "Januari 2024"
  amount: number;
  status: 'Lunas' | 'Pending';
  recorderName: string; // Who recorded the payment (Admin)
}

export interface LetterRequest {
  id: string;
  studentId: string;
  studentName: string;
  type: 'Surat Keterangan Sakit' | 'Surat Izin' | 'Surat Keterangan Aktif';
  date: string;
  description: string;
  status: 'Diproses' | 'Selesai' | 'Ditolak';
}

export interface LabLoan {
  id: string;
  itemName: string; // e.g., "Kunci L Set", "Multimeter"
  borrowerName: string;
  borrowDate: string;
  returnDate?: string;
  status: 'Dipinjam' | 'Dikembalikan' | 'Menunggu'; // Added 'Menunggu' for student requests
  condition: string; // e.g., "Baik", "Rusak Ringan"
  teacherName: string; // NEW: Guru Pembimbing
}
