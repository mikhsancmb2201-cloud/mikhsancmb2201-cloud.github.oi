
import React, { useState } from 'react';
import { User, UserRole, Announcement, Grade, Attendance } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Bell, Trophy, BookOpen, Clock, Users } from 'lucide-react';

interface DashboardProps {
  user: User;
  students: User[]; // Added prop
  announcements: Announcement[];
  allGrades: Grade[];
  allAttendance: Attendance[];
}

export const Dashboard: React.FC<DashboardProps> = ({ user, students, announcements, allGrades, allAttendance }) => {
  // If user is student, select themselves. If teacher/admin, select first student in list or the one selected.
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  // -- Data Processing Logic --
  
  // 1. Determine which ID to show stats for
  // If no students exist yet, fallback to empty string to prevent crash
  const defaultStudentId = students.length > 0 ? students[0].id : '';
  const targetId = user.role === UserRole.STUDENT ? user.id : (selectedStudentId || defaultStudentId);
  
  const targetStudent = user.role === UserRole.STUDENT ? user : students.find(s => s.id === targetId);
  const targetName = targetStudent ? targetStudent.name : 'Data Siswa Kosong';

  // 2. Filter data for charts based on targetId
  const studentGrades = allGrades.filter(g => g.studentId === targetId);
  const studentAttendance = allAttendance.filter(a => a.studentId === targetId);

  // 3. Prepare Chart Data
  const chartDataGrades = studentGrades.length > 0 ? studentGrades.map(g => ({
    subject: g.subject.substring(0, 10) + '...', // Truncate for display
    nilai: g.finalScore
  })) : [{ subject: 'Belum ada data', nilai: 0 }];

  // Attendance Stats Calculation
  const totalDays = studentAttendance.length || 1;
  const presentCount = studentAttendance.filter(a => a.status === 'Hadir').length;
  const sickCount = studentAttendance.filter(a => a.status === 'Sakit').length;
  const permissionCount = studentAttendance.filter(a => a.status === 'Izin').length;
  const alphaCount = studentAttendance.filter(a => a.status === 'Alfa').length;
  
  const attendancePercentage = totalDays > 0 ? Math.round((presentCount / totalDays) * 100) : 0;

  const pieData = [
    { name: 'Hadir', value: presentCount, color: '#22c55e' },
    { name: 'Sakit', value: sickCount, color: '#3b82f6' },
    { name: 'Izin', value: permissionCount, color: '#eab308' },
    { name: 'Alfa', value: alphaCount, color: '#ef4444' },
  ].filter(d => d.value > 0);

  // -- Render Functions --

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Selamat Pagi';
    if (hour < 15) return 'Selamat Siang';
    if (hour < 18) return 'Selamat Sore';
    return 'Selamat Malam';
  };

  const renderStudentSelector = () => {
    if (user.role === UserRole.STUDENT) return null;

    return (
      <div className="col-span-1 lg:col-span-3 bg-white p-6 rounded-xl shadow-sm border border-slate-100 mb-6">
        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-600" />
          Pilih Siswa (Statistik Individual)
        </h3>
        {students.length === 0 ? (
          <p className="text-slate-500 text-sm">Belum ada data siswa. Silakan tambahkan di menu Data Siswa.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {students.map(student => (
              <button
                key={student.id}
                onClick={() => setSelectedStudentId(student.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  targetId === student.id 
                    ? 'bg-blue-600 text-white shadow-md ring-2 ring-blue-600 ring-offset-2' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {student.name}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-white opacity-5 rounded-full transform translate-x-1/2 -translate-y-1/2"></div>
        <div className="relative z-10">
          <h2 className="text-2xl font-bold font-heading mb-2">{getGreeting()}, {user.name}!</h2>
          <p className="text-blue-100">
            {user.role === UserRole.STUDENT 
              ? 'Semangat belajar hari ini. Berikut adalah perkembangan akademikmu.' 
              : 'Silakan pilih siswa di bawah untuk melihat statistik perkembangan individual mereka.'}
          </p>
        </div>
      </div>

      {/* Teacher: Student Selector */}
      {renderStudentSelector()}

      {/* Dynamic Title for Stats */}
      <div className="flex items-center gap-2 mb-2">
        <div className="h-8 w-1 bg-yellow-500 rounded-full"></div>
        <h3 className="text-xl font-bold text-slate-800">
          Laporan Statistik: <span className="text-blue-600">{targetName}</span>
        </h3>
      </div>

      {/* Stats Cards (Dynamic based on selected student) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 text-green-600 rounded-lg">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Kehadiran</p>
              <h4 className="text-xl font-bold text-slate-800">{attendancePercentage}%</h4>
            </div>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Mata Pelajaran</p>
              <h4 className="text-xl font-bold text-slate-800">{studentGrades.length} Mapel</h4>
            </div>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-yellow-100 text-yellow-600 rounded-lg">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Rata-Rata Nilai</p>
              <h4 className="text-xl font-bold text-slate-800">
                {studentGrades.length > 0 
                  ? (studentGrades.reduce((acc, curr) => acc + curr.finalScore, 0) / studentGrades.length).toFixed(1) 
                  : '-'}
              </h4>
            </div>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 text-purple-600 rounded-lg">
              <Bell className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Peringkat Kelas</p>
              <h4 className="text-xl font-bold text-slate-800">
                 {studentGrades.length > 0 ? "5 Besar" : "-"}
              </h4>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Charts Section */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-6">Grafik Nilai Akademik</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
               <BarChart data={chartDataGrades}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="subject" tick={{fontSize: 12}} />
                <YAxis domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="nilai" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Attendance Pie Chart & Announcements */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-slate-800 mb-4">Komposisi Absensi</h3>
            <div className="h-48 w-full relative">
               {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
               ) : (
                 <div className="flex items-center justify-center h-full text-slate-400 text-sm">Belum ada data</div>
               )}
            </div>
            <div className="flex flex-wrap gap-3 justify-center mt-2">
              {pieData.map((d) => (
                <div key={d.name} className="flex items-center gap-1 text-xs text-slate-600">
                  <div className="w-2 h-2 rounded-full" style={{backgroundColor: d.color}}></div>
                  {d.name}: {d.value}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-800">Pengumuman Sekolah</h3>
            </div>
            <div className="space-y-4">
              {announcements.slice(0, 2).map((ann) => (
                <div key={ann.id} className="pb-4 border-b border-slate-100 last:border-0 last:pb-0">
                  <div className="flex items-start gap-3">
                    <div className={`mt-1 min-w-[8px] h-2 rounded-full ${
                      ann.type === 'alert' ? 'bg-red-500' : ann.type === 'event' ? 'bg-yellow-500' : 'bg-blue-500'
                    }`} />
                    <div>
                      <h4 className="text-sm font-semibold text-slate-800">{ann.title}</h4>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">{ann.content}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
