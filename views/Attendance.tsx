
import React, { useState, useMemo, useEffect } from 'react';
import { Attendance, User, UserRole, AttendanceSession } from '../types';
import { CheckCircle2, XCircle, AlertCircle, Clock, CalendarDays, Save, Filter, BarChart3, Search, Plus, Trash2, BookOpen, Edit2 } from 'lucide-react';

interface AttendanceProps {
  user: User;
  students: User[]; // List of students for filtering
  history: Attendance[];
  sessions: AttendanceSession[]; // List of active/past sessions
  onSubmit: (status: string, matkul: string, sessionId: string) => void;
  onEditStatus?: (id: number, newStatus: string) => void;
  onCreateSession: (session: AttendanceSession) => void;
  onDeleteSession: (sessionId: string) => void;
}

export const AttendanceView: React.FC<AttendanceProps> = ({ 
  user, 
  students, 
  history, 
  sessions,
  onSubmit, 
  onEditStatus,
  onCreateSession,
  onDeleteSession
}) => {
  // Student State
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [status, setStatus] = useState('Hadir');
  const [currentTime, setCurrentTime] = useState(new Date()); // State for live clock
  
  // Teacher/Admin State (Session Creation)
  const [newSession, setNewSession] = useState({
    subject: '',
    date: new Date().toISOString().split('T')[0],
    startTime: '07:00',
    endTime: '09:00',
    className: 'XII TKJ 1' // Default / Mock
  });

  // Filter State
  const [filterStudentId, setFilterStudentId] = useState<string>('all');
  const [filterSubject, setFilterSubject] = useState<string>('all');

  const isAdminOrTeacher = user.role !== UserRole.STUDENT;

  // -- Live Clock Effect --
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // -- Derived Data --
  
  // Get Unique Subjects from History for Filter
  const uniqueSubjects = useMemo(() => {
    const subs = new Set(history.map(h => h.subject));
    return Array.from(subs);
  }, [history]);

  // Filter Logic
  const filteredHistory = useMemo(() => {
    return history.filter(h => {
      const matchStudent = filterStudentId === 'all' ? true : h.studentId === filterStudentId;
      const matchSubject = filterSubject === 'all' ? true : h.subject === filterSubject;
      return matchStudent && matchSubject;
    });
  }, [history, filterStudentId, filterSubject]);

  // Statistics Calculation
  const stats = useMemo(() => {
    const total = filteredHistory.length;
    const hadir = filteredHistory.filter(h => h.status === 'Hadir').length;
    const sakit = filteredHistory.filter(h => h.status === 'Sakit').length;
    const izin = filteredHistory.filter(h => h.status === 'Izin').length;
    const alfa = filteredHistory.filter(h => h.status === 'Alfa').length;
    return { total, hadir, sakit, izin, alfa };
  }, [filteredHistory]);

  // -- Handlers --

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSession.subject) return alert("Pilih mata pelajaran!");

    const sessionData: AttendanceSession = {
      id: Date.now().toString(),
      teacherId: user.id,
      teacherName: user.name,
      isActive: true,
      ...newSession
    };
    
    onCreateSession(sessionData);
    alert(`Sesi Absensi ${newSession.subject} berhasil dibuat!`);
    // Reset form partial
    setNewSession(prev => ({ ...prev, subject: '' }));
  };

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedSessionId) return alert("Pilih sesi mata pelajaran!");
    
    const targetSession = sessions.find(s => s.id === selectedSessionId);
    if (!targetSession) return alert("Sesi tidak ditemukan.");

    // Validate Time
    const now = new Date();
    // const currentDate = now.toISOString().split('T')[0];
    const currentHourMinute = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');

    // Simple date/time check (Optional strict mode)
    // if (targetSession.date !== currentDate) return alert("Sesi ini bukan untuk hari ini.");

    if (currentHourMinute < targetSession.startTime || currentHourMinute > targetSession.endTime) {
       return alert(`Absensi ditutup. Waktu absen: ${targetSession.startTime} - ${targetSession.endTime}`);
    }

    onSubmit(status, targetSession.subject, targetSession.id);
    setSelectedSessionId('');
    alert('Absensi berhasil dikirim!');
  };

  const getStatusColor = (s: string) => {
    switch (s) {
      case 'Hadir': return 'bg-green-100 text-green-700 border-green-200';
      case 'Sakit': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Izin': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'Alfa': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  // Filter available sessions for student (Today and active)
  const availableSessions = sessions.filter(s => {
    if (user.role === UserRole.STUDENT) {
       const today = new Date().toISOString().split('T')[0];
       return s.date === today && s.isActive;
    }
    return true; 
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 font-heading">Presensi Kehadiran</h2>
          <p className="text-slate-500 text-sm">
            {isAdminOrTeacher ? 'Buat sesi absen, rekap, dan edit kehadiran siswa.' : 'Isi kehadiran sesuai jadwal mata pelajaran aktif.'}
          </p>
        </div>
        
        {/* Realtime Clock Display */}
        <div className="bg-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 border border-slate-200 shadow-sm text-slate-600">
          <Clock className="w-4 h-4 text-blue-600 animate-pulse" />
          <span className="tabular-nums font-mono font-bold text-slate-800">
            {currentTime.toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit', second: '2-digit'})}
          </span> WIB
          <span className="text-slate-300">|</span>
          <span>{currentTime.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
      </div>

      {/* === TEACHER: CREATE SESSION PANEL === */}
      {isAdminOrTeacher && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Create Session Form */}
          <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-0 overflow-hidden">
            <div className="bg-blue-600 p-4 text-white">
              <h3 className="font-bold flex items-center gap-2">
                <CalendarDays className="w-5 h-5" />
                Buat Sesi Absensi
              </h3>
              <p className="text-blue-100 text-xs mt-1">Atur jadwal, jam, dan mata pelajaran.</p>
            </div>
            
            <form onSubmit={handleCreateSession} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Mata Pelajaran</label>
                <select 
                  required
                  value={newSession.subject}
                  onChange={(e) => setNewSession({...newSession, subject: e.target.value})}
                  className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                >
                  <option value="">-- Pilih Mapel --</option>
                  <option value="Administrasi Infrastruktur Jaringan">Administrasi Infrastruktur Jaringan</option>
                  <option value="Bahasa Indonesia">Bahasa Indonesia</option>
                  <option value="Matematika">Matematika</option>
                  <option value="Produk Kreatif & Kewirausahaan">Produk Kreatif & Kewirausahaan</option>
                  <option value="Bahasa Inggris">Bahasa Inggris</option>
                  <option value="Pendidikan Agama Islam">Pendidikan Agama Islam</option>
                  <option value="Pemrograman Dasar">Pemrograman Dasar</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Tanggal</label>
                <input 
                  type="date" 
                  required
                  value={newSession.date}
                  onChange={(e) => setNewSession({...newSession, date: e.target.value})}
                  className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Jam Buka</label>
                  <input 
                    type="time" 
                    required
                    value={newSession.startTime}
                    onChange={(e) => setNewSession({...newSession, startTime: e.target.value})}
                    className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Jam Tutup</label>
                  <input 
                    type="time" 
                    required
                    value={newSession.endTime}
                    onChange={(e) => setNewSession({...newSession, endTime: e.target.value})}
                    className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button 
                  type="submit"
                  className="w-full bg-blue-600 text-white p-3 rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors flex justify-center items-center gap-2 shadow-lg shadow-blue-600/20"
                >
                  <Plus className="w-4 h-4" /> Buka Sesi Absen
                </button>
              </div>
            </form>
          </div>

          {/* Active Sessions List (Teacher View) */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col h-full">
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <Clock className="w-5 h-5 text-green-600" />
                Daftar Sesi Aktif
              </h3>
              <span className="text-xs font-medium bg-green-100 text-green-700 px-2 py-1 rounded-full">
                {sessions.length} Sesi
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 max-h-[300px] pr-2 custom-scrollbar">
              {sessions.length === 0 ? (
                <div className="text-center py-10 text-slate-400 border-2 border-dashed border-slate-100 rounded-xl">
                  <CalendarDays className="w-8 h-8 mx-auto mb-2 opacity-20" />
                  <p className="text-sm">Belum ada sesi absensi dibuat.</p>
                </div>
              ) : (
                sessions.map(session => (
                  <div key={session.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-blue-200 transition-colors group">
                    <div>
                      <h4 className="font-bold text-slate-800">{session.subject}</h4>
                      <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                        <span className="flex items-center gap-1">
                           <CalendarDays className="w-3 h-3" /> {session.date}
                        </span>
                        <span className="flex items-center gap-1 font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                           <Clock className="w-3 h-3" /> {session.startTime} - {session.endTime}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1">Oleh: {session.teacherName}</p>
                    </div>
                    <button 
                      onClick={() => onDeleteSession(session.id)}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Hapus Sesi"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* === STUDENT: ATTENDANCE FORM === */}
      {!isAdminOrTeacher && (
        <div className="bg-white rounded-xl shadow-lg border border-slate-100 p-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-2 h-full bg-blue-600"></div>
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-6 h-6 text-blue-600" />
            Isi Kehadiran Mata Pelajaran
          </h3>
          
          <form onSubmit={handleStudentSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Pilih Mata Pelajaran (Sesi Aktif)</label>
              <select
                required
                value={selectedSessionId}
                onChange={(e) => setSelectedSessionId(e.target.value)}
                className="w-full rounded-xl border-slate-300 border p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-50"
              >
                <option value="">-- Pilih Kelas Aktif --</option>
                {availableSessions.map(session => (
                   <option key={session.id} value={session.id}>
                      {session.subject} ({session.startTime} - {session.endTime}) - {session.teacherName}
                   </option>
                ))}
              </select>
              {availableSessions.length === 0 && (
                <p className="text-xs text-red-500 mt-2 flex items-center gap-1">
                   <AlertCircle className="w-3 h-3" /> Tidak ada sesi absen yang dibuka saat ini.
                </p>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Status Kehadiran</label>
                  <div className="flex gap-2">
                    {['Hadir', 'Sakit', 'Izin'].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setStatus(s)}
                        className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all ${
                          status === s 
                            ? 'bg-blue-600 text-white shadow-md transform scale-105' 
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
               </div>
               <div className="flex items-end">
                  <button 
                    type="submit" 
                    disabled={availableSessions.length === 0}
                    className="w-full py-3 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-colors shadow-lg shadow-green-600/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <Save className="w-5 h-5" /> Konfirmasi Kehadiran
                  </button>
               </div>
            </div>
          </form>
        </div>
      )}

      {/* === RECAP / HISTORY SECTION (Shared View) === */}
      
      {/* Filter Bar */}
      {isAdminOrTeacher && (
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 items-center">
          <div className="flex items-center gap-2 text-slate-600 font-bold min-w-[100px]">
            <Filter className="w-5 h-5" /> Filter:
          </div>
          <select 
            className="flex-1 w-full p-2 border border-slate-300 rounded-lg text-sm outline-none focus:border-blue-500"
            value={filterStudentId}
            onChange={(e) => setFilterStudentId(e.target.value)}
          >
            <option value="all">Semua Siswa</option>
            {students.map(s => (
              <option key={s.id} value={s.id}>{s.name} - {s.class}</option>
            ))}
          </select>
          <select 
            className="flex-1 w-full p-2 border border-slate-300 rounded-lg text-sm outline-none focus:border-blue-500"
            value={filterSubject}
            onChange={(e) => setFilterSubject(e.target.value)}
          >
             <option value="all">Semua Mata Pelajaran</option>
             {uniqueSubjects.map(sub => (
               <option key={sub} value={sub}>{sub}</option>
             ))}
          </select>
        </div>
      )}

      {/* STATS CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[{l:'Hadir',v:stats.hadir,c:'green'}, {l:'Sakit',v:stats.sakit,c:'blue'}, {l:'Izin',v:stats.izin,c:'yellow'}, {l:'Alfa',v:stats.alfa,c:'red'}].map((item) => (
           <div key={item.l} className={`bg-${item.c}-50 p-4 rounded-xl border border-${item.c}-100`}>
             <p className={`text-xs font-bold text-${item.c}-600 uppercase mb-1`}>{item.l}</p>
             <span className={`text-2xl font-bold text-${item.c}-800`}>{item.v}</span>
           </div>
        ))}
      </div>

      {/* History Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            Riwayat Absensi
          </h3>
          <div className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
            Total: {filteredHistory.length}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase font-semibold">
              <tr>
                <th className="px-6 py-4">Waktu</th>
                <th className="px-6 py-4">Nama Siswa</th>
                <th className="px-6 py-4">Mata Pelajaran</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredHistory.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="text-sm font-bold text-slate-800">{item.date}</div>
                    <div className="text-xs text-slate-500">{item.time} WIB</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-slate-800">{item.studentName}</div>
                    {isAdminOrTeacher && <div className="text-xs text-slate-500">{item.className}</div>}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-3 h-3 text-blue-400" />
                      {item.subject}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {isAdminOrTeacher && onEditStatus ? (
                      <div className="relative group">
                        <select 
                          value={item.status}
                          onChange={(e) => onEditStatus(item.id, e.target.value)}
                          className={`appearance-none cursor-pointer pl-3 pr-8 py-1 rounded-full text-xs font-bold border outline-none focus:ring-2 focus:ring-blue-400 ${getStatusColor(item.status)}`}
                        >
                          <option value="Hadir">Hadir</option>
                          <option value="Sakit">Sakit</option>
                          <option value="Izin">Izin</option>
                          <option value="Alfa">Alfa</option>
                        </select>
                        <Edit2 className="w-3 h-3 absolute right-2 top-1.5 opacity-50 pointer-events-none" />
                      </div>
                    ) : (
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(item.status)}`}>
                        {item.status}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {filteredHistory.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center">
                      <Search className="w-8 h-8 mb-2 opacity-20" />
                      <p>Tidak ada data ditemukan.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
