
import React from 'react';
import { User, UserRole } from '../types';
import { LayoutDashboard, Calendar, CheckSquare, GraduationCap, Users, FileText, LogOut, School, Briefcase } from 'lucide-react';

interface SidebarProps {
  user: User;
  currentView: string;
  onChangeView: (view: string) => void;
  onLogout: () => void;
  isOpen: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ user, currentView, onChangeView, onLogout, isOpen }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT] },
    { id: 'jadwal', label: 'Jadwal Pelajaran', icon: Calendar, roles: [UserRole.TEACHER, UserRole.STUDENT] },
    { id: 'absensi', label: 'Absensi', icon: CheckSquare, roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT] },
    { id: 'nilai', label: 'Data Nilai', icon: GraduationCap, roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT] },
    { id: 'administrasi', label: 'Pusat Administrasi', icon: Briefcase, roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT] }, // Updated roles
    { id: 'data-siswa', label: 'Data Siswa', icon: Users, roles: [UserRole.ADMIN, UserRole.TEACHER] },
    { id: 'laporan', label: 'Laporan & Export', icon: FileText, roles: [UserRole.ADMIN] },
  ];

  const filteredItems = menuItems.filter(item => item.roles.includes(user.role));

  return (
    <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:static md:block shadow-xl`}>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="bg-yellow-500 p-2 rounded-lg">
            <School className="w-6 h-6 text-slate-900" />
          </div>
          <div>
            <h1 className="font-heading font-bold text-lg leading-tight">SMKN 1</h1>
            <p className="text-yellow-500 text-xs font-bold tracking-wider">CEMPAGA</p>
          </div>
        </div>

        {/* User Info */}
        <div className="px-6 py-4">
          <div className="flex items-center gap-3 p-3 bg-slate-800 rounded-xl border border-slate-700">
            <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full border-2 border-yellow-500" />
            <div className="overflow-hidden">
              <p className="text-sm font-semibold truncate">{user.name}</p>
              <p className="text-xs text-slate-400 capitalize">{user.role}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto">
          {filteredItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onChangeView(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 ${
                  isActive 
                    ? 'bg-yellow-500 text-slate-900 shadow-lg shadow-yellow-500/20' 
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-slate-900' : 'text-slate-400'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-red-400 bg-red-400/10 hover:bg-red-400/20 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Keluar Sistem
          </button>
        </div>
      </div>
    </aside>
  );
};
