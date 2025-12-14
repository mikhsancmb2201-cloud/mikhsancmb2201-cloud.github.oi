
import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { UserPlus, Search, User as UserIcon, GraduationCap, Building } from 'lucide-react';

interface StudentsProps {
  students: User[];
  onAddStudent: (student: Omit<User, 'id'>) => void;
  userRole: UserRole;
}

export const StudentsView: React.FC<StudentsProps> = ({ students, onAddStudent, userRole }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    nisn: '',
    major: '',
    className: ''
  });

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (s.nisn && s.nisn.includes(searchTerm)) ||
    (s.class && s.class.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddStudent({
      name: formData.name,
      username: formData.username || formData.nisn, // Fallback username to NISN
      role: UserRole.STUDENT,
      nisn: formData.nisn,
      major: formData.major,
      class: formData.className,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name)}&background=random`
    });
    setFormData({ name: '', username: '', nisn: '', major: '', className: '' });
    setIsModalOpen(false);
    alert('Siswa berhasil didaftarkan!');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 font-heading">Data Siswa</h2>
          <p className="text-slate-500 text-sm">Kelola data siswa terdaftar di SMKN 1 Cempaga</p>
        </div>
        {userRole === UserRole.ADMIN && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 font-medium shadow-sm transition-transform hover:-translate-y-0.5"
          >
            <UserPlus className="w-4 h-4" /> Daftarkan Siswa
          </button>
        )}
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center gap-2">
        <Search className="w-5 h-5 text-slate-400" />
        <input 
          type="text" 
          placeholder="Cari nama, NISN, atau kelas..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 outline-none text-sm text-slate-700 placeholder-slate-400"
        />
      </div>

      {/* Student List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStudents.map((student) => (
          <div key={student.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow group">
            <div className="flex items-start gap-4">
              <img 
                src={student.avatar} 
                alt={student.name} 
                className="w-16 h-16 rounded-full border-2 border-slate-100 group-hover:border-blue-100 transition-colors" 
              />
              <div>
                <h3 className="font-bold text-slate-800">{student.name}</h3>
                <p className="text-xs text-blue-600 font-medium mb-2">{student.nisn}</p>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Building className="w-3 h-3" />
                    <span>{student.class}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <GraduationCap className="w-3 h-3" />
                    <span>{student.major}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
        {filteredStudents.length === 0 && (
           <div className="col-span-full py-10 text-center text-slate-400 bg-white rounded-xl border border-dashed border-slate-200">
              <UserIcon className="w-10 h-10 mx-auto mb-2 opacity-20" />
              Tidak ada data siswa ditemukan.
           </div>
        )}
      </div>

      {/* Modal Add Student */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-scale-in">
            <div className="p-6 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-800">Pendaftaran Siswa Baru</h3>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nama Lengkap</label>
                <input 
                  type="text" required 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Nama Siswa"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">NISN (Login ID)</label>
                  <input 
                    type="text" required 
                    value={formData.nisn}
                    onChange={(e) => setFormData({...formData, nisn: e.target.value})}
                    className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Nomor Induk"
                  />
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Username (Opsional)</label>
                   <input 
                      type="text" 
                      value={formData.username}
                      onChange={(e) => setFormData({...formData, username: e.target.value})}
                      className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="Username unik"
                   />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Kelas</label>
                  <input 
                    type="text" required 
                    value={formData.className}
                    onChange={(e) => setFormData({...formData, className: e.target.value})}
                    className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Contoh: X TKJ 1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Jurusan</label>
                  <select 
                    required 
                    value={formData.major}
                    onChange={(e) => setFormData({...formData, major: e.target.value})}
                    className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="">-- Pilih --</option>
                    <option value="TKJ">Teknik Komputer Jaringan</option>
                    <option value="TKR">Teknik Kendaraan Ringan</option>
                    <option value="AK">Akuntansi</option>
                    <option value="AP">Administrasi Perkantoran</option>
                  </select>
                </div>
              </div>
              
              <div className="pt-4 flex gap-3 justify-end">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-50 rounded-lg"
                >
                  Batal
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 shadow-lg shadow-blue-600/20"
                >
                  Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
