
import React, { useState } from 'react';
import { UserRole } from '../types';
import { School, User, Lock, KeyRound, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { MOCK_USERS } from '../constants';

interface LoginProps {
  onLogin: (role: UserRole, username: string) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [activeTab, setActiveTab] = useState<UserRole>(UserRole.STUDENT);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate network delay
    setTimeout(() => {
      // Logic Validasi: Cari user di database mock
      const foundUser = MOCK_USERS.find(user => {
        // Cek Role
        if (user.role !== activeTab) return false;

        // Cek Username / NISN / NIP
        const isUsernameMatch = user.username === username;
        const isNisnMatch = user.nisn === username;
        const isNipMatch = user.nip === username;

        // Cek Password
        const isPasswordMatch = user.password === password;

        return (isUsernameMatch || isNisnMatch || isNipMatch) && isPasswordMatch;
      });

      if (foundUser) {
        // Login Berhasil
        onLogin(activeTab, username);
      } else {
        // Login Gagal
        setError('Login Gagal! Pastikan ID dan Password benar.');
        setIsLoading(false);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f172a] relative overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute top-1/2 -left-24 w-72 h-72 bg-yellow-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10"></div>
        <div className="absolute bottom-10 right-10 w-64 h-64 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10"></div>
      </div>

      <div className="relative z-10 w-full max-w-md p-6">
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl overflow-hidden">
          
          {/* Header */}
          <div className="p-8 text-center border-b border-white/10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-yellow-500 mb-4 shadow-lg shadow-yellow-500/30 transform hover:scale-105 transition-transform duration-300">
              <School className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white font-heading tracking-tight">Portal Akademik</h2>
            <p className="text-blue-200 mt-1 font-light">SMK Negeri 1 Cempaga</p>
          </div>

          {/* Role Tabs */}
          <div className="flex p-2 bg-black/20">
            {[
              { id: UserRole.STUDENT, label: 'Siswa' },
              { id: UserRole.TEACHER, label: 'Guru' },
              { id: UserRole.ADMIN, label: 'Admin' }
            ].map((role) => (
              <button
                key={role.id}
                onClick={() => { setActiveTab(role.id); setError(''); }}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                  activeTab === role.id 
                    ? 'bg-white text-blue-900 shadow-md transform scale-[1.02]' 
                    : 'text-blue-200 hover:text-white hover:bg-white/5'
                }`}
              >
                {role.label}
              </button>
            ))}
          </div>

          {/* Form */}
          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              
              {error && (
                <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 flex items-center gap-2 text-red-200 text-xs animate-fade-in">
                  <AlertCircle className="w-4 h-4 text-red-400" />
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-blue-200 mb-1.5 ml-1">
                  {activeTab === UserRole.STUDENT ? 'NISN' : activeTab === UserRole.TEACHER ? 'NIP' : 'Username'}
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-blue-300 group-focus-within:text-yellow-400 transition-colors" />
                  </div>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 bg-black/20 border border-white/10 rounded-xl text-white placeholder-blue-300/50 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all"
                    placeholder={`Masukkan ${activeTab === UserRole.STUDENT ? 'NISN' : 'ID'}...`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-blue-200 mb-1.5 ml-1">Password</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <KeyRound className="h-5 w-5 text-blue-300 group-focus-within:text-yellow-400 transition-colors" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-10 pr-10 py-2.5 bg-black/20 border border-white/10 rounded-xl text-white placeholder-blue-300/50 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-blue-300 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <div className="flex justify-end mt-2">
                  <button type="button" className="text-[10px] text-blue-300 hover:text-yellow-400 transition-colors" onClick={() => alert("Hubungi Administrator Sekolah untuk reset password.")}>
                    Lupa Password?
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center py-3 px-4 rounded-xl shadow-lg text-sm font-bold text-blue-900 bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-300 hover:to-yellow-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:-translate-y-0.5 active:translate-y-0"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-blue-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Memproses...</span>
                  </div>
                ) : (
                  <>
                    <Lock className="w-4 h-4 mr-2" />
                    Masuk Portal
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 text-center border-t border-white/5 pt-4">
              <p className="text-[10px] text-blue-300/60 uppercase tracking-wider">
                Sistem Informasi Akademik Ver 1.0.0
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
