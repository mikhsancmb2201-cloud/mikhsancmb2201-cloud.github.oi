
import React, { useState } from 'react';
import { SPPPayment, LabLoan, LetterRequest, User, UserRole } from '../types';
import { Banknote, FileText, FlaskConical, Upload, Clock, UserCheck, Edit2, Download } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface AdministrationProps {
  user: User;
  students: User[];
  teachers: User[]; 
  sppData: SPPPayment[];
  labData: LabLoan[];
  letterData: LetterRequest[];
  onAddSPP: (payment: Omit<SPPPayment, 'id'>) => void;
  onUpdateSPPStatus: (id: string, status: string) => void;
  onAddLabLoan: (loan: Omit<LabLoan, 'id'>) => void;
  onUpdateLabStatus: (id: string, status: string) => void;
  onAddLetter: (letter: Omit<LetterRequest, 'id'>) => void;
  onUpdateLetterStatus: (id: string, status: string) => void;
}

export const AdministrationView: React.FC<AdministrationProps> = ({
  user, students, teachers, sppData, labData, letterData, 
  onAddSPP, onUpdateSPPStatus, onAddLabLoan, onUpdateLabStatus, onAddLetter, onUpdateLetterStatus
}) => {
  const [activeTab, setActiveTab] = useState<'spp' | 'letters' | 'lab'>('spp');
  
  const isStudent = user.role === UserRole.STUDENT;

  // SPP Forms
  const [sppForm, setSppForm] = useState({ studentId: '', month: '', amount: 150000 });
  
  // Lab Forms
  const [labForm, setLabForm] = useState({ itemName: '', borrowerName: '', condition: 'Baik', teacherName: '' });
  
  // Letter Forms
  const [letterForm, setLetterForm] = useState({ studentId: '', type: 'Surat Keterangan Sakit' as any, description: '' });

  // -- Data Filters --
  const filteredSPP = isStudent ? sppData.filter(s => s.studentId === user.id) : sppData;
  const filteredLetters = isStudent ? letterData.filter(l => l.studentId === user.id) : letterData;
  const filteredLab = isStudent ? labData.filter(l => l.borrowerName === user.name) : labData;

  // -- Helpers for Styling --
  const getStatusColor = (status: string) => {
    switch (status) {
      // SPP
      case 'Lunas': return 'bg-green-100 text-green-700 border-green-200';
      case 'Pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      // Lab
      case 'Dipinjam': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'Dikembalikan': return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'Menunggu': return 'bg-orange-100 text-orange-700 border-orange-200';
      // Surat
      case 'Selesai': return 'bg-green-100 text-green-700 border-green-200';
      case 'Ditolak': return 'bg-red-100 text-red-700 border-red-200';
      case 'Diproses': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  // -- PDF Export Functions --

  const downloadSPPReport = () => {
    const doc = new jsPDF();
    doc.text('LAPORAN PEMBAYARAN SPP', 14, 15);
    doc.setFontSize(10);
    doc.text(`Dicetak: ${new Date().toLocaleDateString()}`, 14, 22);
    
    const tableData = filteredSPP.map(s => [
      s.date,
      s.studentName,
      s.month,
      `Rp ${s.amount.toLocaleString('id-ID')}`,
      s.status
    ]);

    autoTable(doc, {
      head: [['Tanggal', 'Siswa', 'Bulan', 'Jumlah', 'Status']],
      body: tableData,
      startY: 25,
    });
    doc.save('Laporan_SPP.pdf');
  };

  const downloadLabReport = () => {
    const doc = new jsPDF();
    doc.text('LAPORAN PEMINJAMAN LAB', 14, 15);
    doc.setFontSize(10);
    doc.text(`Dicetak: ${new Date().toLocaleDateString()}`, 14, 22);

    const tableData = filteredLab.map(l => [
      l.itemName,
      l.borrowerName,
      l.borrowDate,
      l.teacherName,
      l.status
    ]);

    autoTable(doc, {
      head: [['Nama Alat', 'Peminjam', 'Tgl Pinjam', 'Pembimbing', 'Status']],
      body: tableData,
      startY: 25,
    });
    doc.save('Laporan_Lab.pdf');
  };

  const downloadLetterReport = () => {
    const doc = new jsPDF();
    doc.text('REKAPITULASI SURAT KETERANGAN', 14, 15);
    doc.setFontSize(10);
    doc.text(`Dicetak: ${new Date().toLocaleDateString()}`, 14, 22);

    const tableData = filteredLetters.map(l => [
      l.type,
      l.studentName,
      l.date,
      l.description,
      l.status
    ]);

    autoTable(doc, {
      head: [['Jenis Surat', 'Siswa', 'Tanggal', 'Keterangan', 'Status']],
      body: tableData,
      startY: 25,
    });
    doc.save('Laporan_Surat.pdf');
  };

  // -- Handlers --
  const handleSppSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetStudentId = isStudent ? user.id : sppForm.studentId;
    const targetStudentName = isStudent ? user.name : students.find(s => s.id === targetStudentId)?.name || 'Unknown';
    
    onAddSPP({
      studentId: targetStudentId,
      studentName: targetStudentName,
      date: new Date().toISOString().split('T')[0],
      month: sppForm.month,
      amount: sppForm.amount,
      status: isStudent ? 'Pending' : 'Lunas',
      recorderName: isStudent ? 'Self-Service (Transfer)' : user.name
    });
    setSppForm({ ...sppForm, month: '' }); 
    alert(isStudent ? 'Konfirmasi pembayaran dikirim! Menunggu verifikasi admin.' : 'Pembayaran SPP Berhasil Dicatat!');
  };

  const handleLabSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if(!labForm.teacherName) return alert("Wajib memilih Guru Pembimbing!");
    const borrower = isStudent ? user.name : labForm.borrowerName;

    onAddLabLoan({
      itemName: labForm.itemName,
      borrowerName: borrower,
      borrowDate: new Date().toISOString().split('T')[0],
      status: isStudent ? 'Menunggu' : 'Dipinjam',
      condition: labForm.condition,
      teacherName: labForm.teacherName
    });
    setLabForm({ itemName: '', borrowerName: '', condition: 'Baik', teacherName: '' });
    alert(isStudent ? 'Permintaan peminjaman alat dikirim!' : 'Peminjaman Alat Tercatat!');
  };

  const handleLetterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetStudentId = isStudent ? user.id : letterForm.studentId;
    const targetStudentName = isStudent ? user.name : students.find(s => s.id === targetStudentId)?.name || 'Unknown';

    onAddLetter({
      studentId: targetStudentId,
      studentName: targetStudentName,
      type: letterForm.type,
      date: new Date().toISOString().split('T')[0],
      description: letterForm.description,
      status: 'Diproses'
    });
    setLetterForm({ ...letterForm, description: '' });
    alert('Permintaan Surat Dibuat!');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 font-heading">Pusat Administrasi</h2>
          <p className="text-slate-500 text-sm">
            {isStudent ? 'Layanan Mandiri Siswa: SPP, Surat, dan Peminjaman.' : 'Kelola Keuangan, Persuratan, dan Inventaris Laboratorium.'}
          </p>
        </div>
        <div className="flex bg-white rounded-lg p-1 border border-slate-200 shadow-sm">
          {[
            { id: 'spp', label: 'Pembayaran SPP', icon: Banknote },
            { id: 'letters', label: 'Layanan Surat', icon: FileText },
            { id: 'lab', label: 'Pinjam Alat Lab', icon: FlaskConical }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-all ${
                activeTab === tab.id 
                  ? 'bg-blue-600 text-white shadow-sm' 
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span className="hidden md:inline">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* === TAB 1: SPP (KEUANGAN) === */}
      {activeTab === 'spp' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-fit">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Banknote className="w-5 h-5 text-green-600" />
              {isStudent ? 'Form Bayar SPP (Transfer)' : 'Input Pembayaran SPP'}
            </h3>
            <form onSubmit={handleSppSubmit} className="space-y-4">
              {!isStudent && (
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Siswa</label>
                  <select 
                    required 
                    value={sppForm.studentId}
                    onChange={e => setSppForm({...sppForm, studentId: e.target.value})}
                    className="w-full mt-1 border border-slate-300 rounded-lg p-2 text-sm"
                  >
                    <option value="">-- Pilih Siswa --</option>
                    {students.map(s => <option key={s.id} value={s.id}>{s.name} - {s.class}</option>)}
                  </select>
                </div>
              )}
              {isStudent && (
                <div className="bg-green-50 p-3 rounded-lg border border-green-100 text-xs text-green-800 mb-2">
                  <p className="font-bold mb-1">Rekening Sekolah:</p>
                  <p>Bank Kalteng: 123-456-7890</p>
                  <p>A/n SMKN 1 Cempaga</p>
                </div>
              )}
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Bulan Tagihan</label>
                <input 
                  type="text" required placeholder="Contoh: Maret 2024"
                  value={sppForm.month}
                  onChange={e => setSppForm({...sppForm, month: e.target.value})}
                  className="w-full mt-1 border border-slate-300 rounded-lg p-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Nominal (Rp)</label>
                <input 
                  type="number" required
                  value={sppForm.amount}
                  onChange={e => setSppForm({...sppForm, amount: parseInt(e.target.value)})}
                  className="w-full mt-1 border border-slate-300 rounded-lg p-2 text-sm"
                />
              </div>
              <button type="submit" className="w-full py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2">
                {isStudent ? <Upload className="w-4 h-4" /> : null}
                {isStudent ? 'Konfirmasi Transfer' : 'Simpan Pembayaran'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center">
               <h3 className="font-bold text-slate-800">Riwayat Pembayaran SPP</h3>
               <button onClick={downloadSPPReport} className="text-xs bg-slate-100 text-slate-600 px-3 py-1.5 rounded-lg font-medium flex items-center gap-1 hover:bg-slate-200">
                  <Download className="w-3 h-3" /> PDF
               </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600 uppercase text-xs">
                  <tr>
                    <th className="px-6 py-3">Tanggal</th>
                    <th className="px-6 py-3">Nama Siswa</th>
                    <th className="px-6 py-3">Bulan</th>
                    <th className="px-6 py-3">Nominal</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSPP.map(item => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4">{item.date}</td>
                      <td className="px-6 py-4 font-medium">{item.studentName}</td>
                      <td className="px-6 py-4">{item.month}</td>
                      <td className="px-6 py-4">Rp {item.amount.toLocaleString('id-ID')}</td>
                      <td className="px-6 py-4">
                        {!isStudent ? (
                          <div className="relative group w-fit">
                             <select 
                                value={item.status}
                                onChange={(e) => onUpdateSPPStatus(item.id, e.target.value)}
                                className={`appearance-none cursor-pointer pl-3 pr-8 py-1 rounded-full text-xs font-bold border outline-none focus:ring-2 focus:ring-blue-400 ${getStatusColor(item.status)}`}
                             >
                                <option value="Pending">Pending</option>
                                <option value="Lunas">Lunas</option>
                             </select>
                             <Edit2 className="w-3 h-3 absolute right-2 top-1.5 opacity-50 pointer-events-none" />
                          </div>
                        ) : (
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(item.status)}`}>
                            {item.status}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filteredSPP.length === 0 && (
                    <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-400">Belum ada data pembayaran.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* === TAB 2: LETTERS (SURAT) === */}
      {activeTab === 'letters' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-fit">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              {isStudent ? 'Ajukan Surat Izin / Sakit' : 'Buat Surat Keterangan'}
            </h3>
            <form onSubmit={handleLetterSubmit} className="space-y-4">
              {!isStudent && (
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Siswa</label>
                  <select 
                    required 
                    value={letterForm.studentId}
                    onChange={e => setLetterForm({...letterForm, studentId: e.target.value})}
                    className="w-full mt-1 border border-slate-300 rounded-lg p-2 text-sm"
                  >
                    <option value="">-- Pilih Siswa --</option>
                    {students.map(s => <option key={s.id} value={s.id}>{s.name} - {s.class}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Jenis Surat</label>
                <select 
                  required
                  value={letterForm.type}
                  onChange={e => setLetterForm({...letterForm, type: e.target.value as any})}
                  className="w-full mt-1 border border-slate-300 rounded-lg p-2 text-sm"
                >
                  <option value="Surat Keterangan Sakit">Surat Keterangan Sakit</option>
                  <option value="Surat Izin">Surat Izin</option>
                  <option value="Surat Keterangan Aktif">Surat Keterangan Aktif</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Keterangan / Alasan</label>
                <textarea 
                  required rows={3}
                  value={letterForm.description}
                  onChange={e => setLetterForm({...letterForm, description: e.target.value})}
                  className="w-full mt-1 border border-slate-300 rounded-lg p-2 text-sm"
                  placeholder={isStudent ? "Jelaskan alasan izin atau sakit..." : "Deskripsi singkat..."}
                />
              </div>
              <button type="submit" className="w-full py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors">
                {isStudent ? 'Kirim Permintaan' : 'Buat Surat'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
             <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-bold text-slate-800">Daftar Surat</h3>
                <button onClick={downloadLetterReport} className="text-xs bg-slate-100 text-slate-600 px-3 py-1.5 rounded-lg font-medium flex items-center gap-1 hover:bg-slate-200">
                  <Download className="w-3 h-3" /> PDF
                </button>
             </div>
             <div className="space-y-4 p-4">
                {filteredLetters.map(letter => (
                  <div key={letter.id} className="flex items-start justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                     <div className="flex items-start gap-4">
                        <div className="p-3 bg-white rounded-lg shadow-sm text-blue-600">
                           <FileText className="w-6 h-6" />
                        </div>
                        <div>
                           <h4 className="font-bold text-slate-800">{letter.type}</h4>
                           <p className="text-sm text-slate-600 font-medium">{letter.studentName}</p>
                           <p className="text-xs text-slate-500 mt-1">{letter.date} • {letter.description}</p>
                        </div>
                     </div>
                     <div className="flex flex-col items-end gap-2">
                       {!isStudent ? (
                          <div className="relative group w-fit">
                             <select 
                                value={letter.status}
                                onChange={(e) => onUpdateLetterStatus(letter.id, e.target.value)}
                                className={`appearance-none cursor-pointer pl-3 pr-8 py-1 rounded-full text-xs font-bold border outline-none focus:ring-2 focus:ring-blue-400 ${getStatusColor(letter.status)}`}
                             >
                                <option value="Diproses">Diproses</option>
                                <option value="Selesai">Selesai</option>
                                <option value="Ditolak">Ditolak</option>
                             </select>
                             <Edit2 className="w-3 h-3 absolute right-2 top-1.5 opacity-50 pointer-events-none" />
                          </div>
                       ) : (
                          <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(letter.status)}`}>
                             {letter.status}
                          </span>
                       )}
                     </div>
                  </div>
                ))}
                {filteredLetters.length === 0 && <p className="text-center text-slate-400">Tidak ada data surat.</p>}
             </div>
          </div>
        </div>
      )}

      {/* === TAB 3: LAB (INVENTARIS) === */}
      {activeTab === 'lab' && (
        <div className="space-y-6">
          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
             <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                <h4 className="text-xs font-bold text-slate-500 uppercase">Total Peminjaman</h4>
                <p className="text-2xl font-bold text-slate-800">{filteredLab.length}</p>
             </div>
             <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-100 shadow-sm">
                <h4 className="text-xs font-bold text-yellow-600 uppercase">Status Dipinjam</h4>
                <p className="text-2xl font-bold text-yellow-800">{filteredLab.filter(l => l.status === 'Dipinjam').length}</p>
             </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-fit">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <FlaskConical className="w-5 h-5 text-purple-600" />
                  {isStudent ? 'Form Pinjam Alat' : 'Form Peminjaman Alat'}
                </h3>
                <form onSubmit={handleLabSubmit} className="space-y-4">
                   <div>
                      <label className="text-xs font-bold text-slate-500 uppercase">Nama Alat</label>
                      <input 
                         type="text" required placeholder="Contoh: Kunci L Set"
                         value={labForm.itemName}
                         onChange={e => setLabForm({...labForm, itemName: e.target.value})}
                         className="w-full mt-1 border border-slate-300 rounded-lg p-2 text-sm"
                      />
                   </div>
                   {!isStudent && (
                    <div>
                        <label className="text-xs font-bold text-slate-500 uppercase">Peminjam</label>
                        <input 
                          type="text" required placeholder="Nama Siswa / Guru"
                          value={labForm.borrowerName}
                          onChange={e => setLabForm({...labForm, borrowerName: e.target.value})}
                          className="w-full mt-1 border border-slate-300 rounded-lg p-2 text-sm"
                        />
                    </div>
                   )}
                   <div>
                      <label className="text-xs font-bold text-slate-500 uppercase">Guru Pembimbing</label>
                      <select
                         required
                         value={labForm.teacherName}
                         onChange={e => setLabForm({...labForm, teacherName: e.target.value})}
                         className="w-full mt-1 border border-slate-300 rounded-lg p-2 text-sm"
                      >
                         <option value="">-- Pilih Guru --</option>
                         {teachers.map(t => (
                            <option key={t.id} value={t.name}>{t.name}</option>
                         ))}
                      </select>
                   </div>
                   <div>
                      <label className="text-xs font-bold text-slate-500 uppercase">Kondisi Awal</label>
                      <select 
                        value={labForm.condition}
                        onChange={e => setLabForm({...labForm, condition: e.target.value})}
                        className="w-full mt-1 border border-slate-300 rounded-lg p-2 text-sm"
                      >
                         <option value="Baik">Baik</option>
                         <option value="Rusak Ringan">Rusak Ringan</option>
                      </select>
                   </div>
                   <button type="submit" className="w-full py-2 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-700 transition-colors">
                      {isStudent ? 'Ajukan Peminjaman' : 'Catat Peminjaman'}
                   </button>
                </form>
             </div>

             <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                   <h3 className="font-bold text-slate-800">Daftar Peminjaman</h3>
                   <button onClick={downloadLabReport} className="text-xs bg-slate-100 text-slate-600 px-3 py-1.5 rounded-lg font-medium flex items-center gap-1 hover:bg-slate-200">
                     <Download className="w-3 h-3" /> PDF
                   </button>
                </div>
                <div className="overflow-x-auto">
                   <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-slate-600 uppercase text-xs">
                         <tr>
                            <th className="px-6 py-3">Nama Alat</th>
                            <th className="px-6 py-3">Peminjam</th>
                            <th className="px-6 py-3">Pembimbing</th>
                            <th className="px-6 py-3">Status</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                         {filteredLab.map(loan => (
                            <tr key={loan.id} className="hover:bg-slate-50">
                               <td className="px-6 py-4">
                                 <p className="font-bold text-slate-700">{loan.itemName}</p>
                                 <p className="text-xs text-slate-400">{loan.borrowDate}</p>
                               </td>
                               <td className="px-6 py-4">{loan.borrowerName}</td>
                               <td className="px-6 py-4 text-xs text-slate-600 flex items-center gap-1">
                                  <UserCheck className="w-3 h-3 text-purple-600" />
                                  {loan.teacherName || '-'}
                               </td>
                               <td className="px-6 py-4">
                                  {!isStudent ? (
                                    <div className="relative group w-fit">
                                       <select 
                                          value={loan.status}
                                          onChange={(e) => onUpdateLabStatus(loan.id, e.target.value)}
                                          className={`appearance-none cursor-pointer pl-3 pr-8 py-1 rounded-full text-xs font-bold border outline-none focus:ring-2 focus:ring-blue-400 ${getStatusColor(loan.status)}`}
                                       >
                                          <option value="Menunggu">Menunggu</option>
                                          <option value="Dipinjam">Dipinjam</option>
                                          <option value="Dikembalikan">Dikembalikan</option>
                                       </select>
                                       <Edit2 className="w-3 h-3 absolute right-2 top-1.5 opacity-50 pointer-events-none" />
                                    </div>
                                  ) : (
                                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(loan.status)}`}>
                                      {loan.status}
                                    </span>
                                  )}
                               </td>
                            </tr>
                         ))}
                         {filteredLab.length === 0 && (
                            <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-400">Tidak ada peminjaman alat.</td></tr>
                         )}
                      </tbody>
                   </table>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};
