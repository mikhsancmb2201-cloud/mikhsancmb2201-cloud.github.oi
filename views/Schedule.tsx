
import React, { useState, useEffect } from 'react';
import { ScheduleItem, User, UserRole } from '../types';
import { Clock, MapPin, User as UserIcon, Edit2, Save, X, Plus, Trash2, Download } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface ScheduleProps {
  schedule: ScheduleItem[];
  user: User;
  onUpdateSchedule: (newSchedule: ScheduleItem[]) => void;
}

export const Schedule: React.FC<ScheduleProps> = ({ schedule, user, onUpdateSchedule }) => {
  const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];
  const [isEditing, setIsEditing] = useState(false);
  const [tempSchedule, setTempSchedule] = useState<ScheduleItem[]>(schedule);

  // Sync tempSchedule whenever schedule prop changes (e.g. after save)
  useEffect(() => {
    setTempSchedule(schedule);
  }, [schedule]);

  // -- handlers for editing --
  const handleEditToggle = () => {
    // Always reset temp schedule to current props when entering or exiting edit mode (Cancel)
    setTempSchedule(schedule);
    setIsEditing(!isEditing);
  };

  const handleSave = () => {
    onUpdateSchedule(tempSchedule);
    setIsEditing(false);
    alert('Jadwal berhasil diperbarui.');
  };

  const handleChange = (id: number, field: keyof ScheduleItem, value: string) => {
    setTempSchedule(prev => prev.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const handleDelete = (id: number) => {
    // Directly filter out the item with the matching ID
    // No window.confirm needed here since we are in "Edit Mode" and have a Cancel/Save button
    const updated = tempSchedule.filter(item => item.id !== id);
    setTempSchedule(updated);
  };

  const handleAdd = (day: string) => {
    const newItem: ScheduleItem = {
      id: Date.now() + Math.floor(Math.random() * 1000), // Unique ID
      day,
      subject: '', // Empty for user to fill
      time: '07:00 - 08:30',
      room: '',
      teacher: user.name, // Auto-fill with current teacher's name
      className: 'XII TKJ 1'
    };
    setTempSchedule(prev => [...prev, newItem]);
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(18);
    doc.text('JADWAL PELAJARAN SMKN 1 CEMPAGA', 14, 15);
    doc.setFontSize(12);
    doc.text(`Kelas: ${user.role === UserRole.STUDENT ? (user.class || 'Umum') : 'XII TKJ 1'}`, 14, 22);
    doc.text(`Semester: Genap 2023/2024`, 14, 28);

    // Prepare Data sorted by Day and Time
    const dayOrder: { [key: string]: number } = { 'Senin': 1, 'Selasa': 2, 'Rabu': 3, 'Kamis': 4, 'Jumat': 5 };
    
    const sortedSchedule = [...schedule].sort((a, b) => {
      if (dayOrder[a.day] !== dayOrder[b.day]) {
        return dayOrder[a.day] - dayOrder[b.day];
      }
      return a.time.localeCompare(b.time);
    });

    const tableData = sortedSchedule.map(item => [
      item.day,
      item.time,
      item.subject,
      item.room,
      item.teacher
    ]);

    autoTable(doc, {
      head: [['Hari', 'Waktu', 'Mata Pelajaran', 'Ruangan', 'Guru Pengampu']],
      body: tableData,
      startY: 35,
      theme: 'grid',
      headStyles: { fillColor: [59, 130, 246] }, // Blue color
      styles: { fontSize: 10 },
    });

    doc.save('Jadwal_Pelajaran_SMKN1_Cempaga.pdf');
  };

  const canEdit = user.role !== UserRole.STUDENT;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 font-heading">Jadwal Pelajaran</h2>
          <p className="text-slate-500 text-sm">Semester Genap TA 2023/2024</p>
        </div>
        <div className="flex gap-2">
          {canEdit && (
            isEditing ? (
              <>
                <button onClick={handleEditToggle} className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 flex items-center gap-2 font-medium">
                  <X className="w-4 h-4" /> Batal
                </button>
                <button onClick={handleSave} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 font-medium shadow-sm">
                  <Save className="w-4 h-4" /> Simpan Perubahan
                </button>
              </>
            ) : (
              <button onClick={handleEditToggle} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 font-medium shadow-sm transition-all hover:shadow-blue-600/20">
                <Edit2 className="w-4 h-4" /> Kelola Jadwal (Guru)
              </button>
            )
          )}
          {!isEditing && (
            <button 
              onClick={handleDownloadPDF}
              className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors shadow-sm flex items-center gap-2"
            >
              <Download className="w-4 h-4" /> Download PDF
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {days.map((day) => {
          // In View mode: Filter original schedule
          // In Edit mode: Filter temporary schedule (state)
          const dailySchedule = isEditing 
            ? tempSchedule.filter(s => s.day === day)
            : schedule.filter(s => s.day === day);
          
          if (!isEditing && dailySchedule.length === 0) return null;

          return (
            <div key={day} className={`bg-white rounded-xl shadow-sm border ${isEditing ? 'border-blue-200 ring-2 ring-blue-50' : 'border-slate-100'} overflow-hidden transition-all`}>
              <div className="bg-slate-50 px-6 py-3 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <span className="w-2 h-6 bg-yellow-500 rounded-sm"></span>
                  {day}
                </h3>
                {isEditing ? (
                  <button 
                    type="button"
                    onClick={() => handleAdd(day)} 
                    className="text-sm font-bold text-blue-600 flex items-center gap-1 hover:bg-blue-50 px-3 py-1 rounded-md transition-colors border border-blue-200 bg-white"
                  >
                    <Plus className="w-4 h-4" /> Tambah Mapel
                  </button>
                ) : (
                  <span className="text-xs font-medium bg-slate-200 text-slate-600 px-2 py-1 rounded">
                    {dailySchedule.length} Mapel
                  </span>
                )}
              </div>
              <div className="divide-y divide-slate-100">
                {dailySchedule.map((item) => (
                  <div key={item.id} className="p-4 hover:bg-slate-50 transition-colors flex flex-col md:flex-row md:items-start gap-4 group">
                    {/* Time & Room */}
                    <div className="md:w-48 flex-shrink-0 space-y-2">
                      {isEditing ? (
                        <>
                           <div className="flex flex-col">
                             <label className="text-[10px] text-slate-400 font-bold uppercase">Waktu</label>
                             <input 
                                type="text" 
                                value={item.time} 
                                onChange={(e) => handleChange(item.id, 'time', e.target.value)}
                                className="w-full text-sm border border-slate-300 rounded px-2 py-1.5 focus:border-blue-500 outline-none"
                                placeholder="07:00 - 09:00"
                             />
                           </div>
                           <div className="flex flex-col">
                             <label className="text-[10px] text-slate-400 font-bold uppercase">Ruang</label>
                             <input 
                                type="text" 
                                value={item.room} 
                                onChange={(e) => handleChange(item.id, 'room', e.target.value)}
                                className="w-full text-sm border border-slate-300 rounded px-2 py-1.5 focus:border-blue-500 outline-none"
                                placeholder="Contoh: R.Teori 1"
                             />
                           </div>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center gap-2 text-blue-600 font-medium bg-blue-50 w-fit px-3 py-1 rounded-md mb-1">
                            <Clock className="w-4 h-4" />
                            {item.time}
                          </div>
                          <div className="flex items-center gap-2 text-slate-500 text-sm">
                            <MapPin className="w-3 h-3" />
                            {item.room || 'Belum diatur'}
                          </div>
                        </>
                      )}
                    </div>
                    
                    {/* Subject & Teacher */}
                    <div className="flex-grow space-y-2">
                       {isEditing ? (
                          <>
                             <div className="flex flex-col">
                               <label className="text-[10px] text-slate-400 font-bold uppercase">Mata Pelajaran</label>
                               <input 
                                  type="text" 
                                  value={item.subject} 
                                  onChange={(e) => handleChange(item.id, 'subject', e.target.value)}
                                  className="w-full font-bold text-slate-800 border border-slate-300 rounded px-2 py-1.5 focus:border-blue-500 outline-none"
                                  placeholder="Nama Mata Pelajaran"
                               />
                             </div>
                             <div className="flex flex-col">
                               <label className="text-[10px] text-slate-400 font-bold uppercase">Pengajar</label>
                               <input 
                                  type="text" 
                                  value={item.teacher} 
                                  onChange={(e) => handleChange(item.id, 'teacher', e.target.value)}
                                  className="w-full text-sm text-slate-600 border border-slate-300 rounded px-2 py-1.5 focus:border-blue-500 outline-none"
                                  placeholder="Nama Guru"
                               />
                             </div>
                          </>
                       ) : (
                          <>
                            <h4 className="font-bold text-slate-800 text-lg">{item.subject || <span className="text-slate-400 italic">Mapel Kosong</span>}</h4>
                            <div className="flex items-center gap-2 text-slate-500 text-sm mt-1">
                              <UserIcon className="w-4 h-4" />
                              {item.teacher}
                            </div>
                          </>
                       )}
                    </div>

                    {/* Actions */}
                    <div className="md:w-32 flex-shrink-0 md:text-right flex items-center justify-end h-full">
                       {isEditing ? (
                         <button 
                            type="button"
                            onClick={() => handleDelete(item.id)} 
                            className="text-red-500 bg-red-50 hover:bg-red-100 hover:text-red-700 p-2 rounded-lg transition-colors flex items-center gap-2 text-xs font-bold border border-red-100 shadow-sm"
                            title="Hapus Mapel"
                         >
                            <Trash2 className="w-4 h-4" /> Hapus
                         </button>
                       ) : (
                         <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                           Wajib
                         </span>
                       )}
                    </div>
                  </div>
                ))}
                {dailySchedule.length === 0 && (
                  <div className="p-8 text-center text-slate-400 text-sm italic border-2 border-dashed border-slate-100 m-4 rounded-lg">
                    {isEditing ? 'Belum ada mapel. Klik "Tambah Mapel".' : 'Tidak ada jadwal untuk hari ini.'}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
