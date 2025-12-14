
import React, { useState } from 'react';
import { Grade, User, UserRole } from '../types';
import { Download, Plus, Save, FileText } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface GradesProps {
  user: User;
  grades: Grade[];
  onAddGrade?: (grade: Omit<Grade, 'id'>) => void;
}

export const GradesView: React.FC<GradesProps> = ({ user, grades, onAddGrade }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newGrade, setNewGrade] = useState({
    studentId: '',
    subject: '',
    assignment: 0,
    midExam: 0,
    finalExam: 0
  });

  const handleExportCSV = () => {
    // Simple CSV Export Logic
    const headers = ['Mata Pelajaran', 'Tugas', 'UTS', 'UAS', 'Nilai Akhir', 'Grade'];
    const rows = grades.map(g => [g.subject, g.assignment, g.midExam, g.finalExam, g.finalScore, g.letter]);
    
    let csvContent = "data:text/csv;charset=utf-8," 
        + headers.join(",") + "\n" 
        + rows.map(e => e.join(",")).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "data_nilai_siswa.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text('TRANSKRIP NILAI AKADEMIK', 14, 15);
    doc.setFontSize(12);
    doc.text(`Nama: ${user.name}`, 14, 22);
    doc.text(`NISN/NIP: ${user.nisn || user.nip || '-'}`, 14, 28);
    doc.text('SMKN 1 CEMPAGA', 14, 34);

    const tableData = grades.map(g => [
      g.subject,
      g.assignment,
      g.midExam,
      g.finalExam,
      g.finalScore,
      g.letter
    ]);

    autoTable(doc, {
      head: [['Mata Pelajaran', 'Tugas', 'UTS', 'UAS', 'Nilai Akhir', 'Grade']],
      body: tableData,
      startY: 40,
      theme: 'grid',
      headStyles: { fillColor: [59, 130, 246] },
    });

    doc.save('Transkrip_Nilai.pdf');
  };

  const calculateFinal = () => {
    const score = (newGrade.assignment * 0.3) + (newGrade.midExam * 0.3) + (newGrade.finalExam * 0.4);
    const letter = score >= 85 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : score >= 50 ? 'D' : 'E';
    return { finalScore: parseFloat(score.toFixed(2)), letter };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onAddGrade) {
      const { finalScore, letter } = calculateFinal();
      onAddGrade({
        ...newGrade,
        finalScore,
        letter,
        studentName: 'Siswa Baru' // Placeholder logic
      } as any);
      setIsAdding(false);
      setNewGrade({ studentId: '', subject: '', assignment: 0, midExam: 0, finalExam: 0 });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 font-heading">Data Nilai Akademik</h2>
          <p className="text-slate-500 text-sm">Transkrip Nilai Sementara</p>
        </div>
        <div className="flex gap-2">
           {user.role !== UserRole.STUDENT && (
            <button 
              onClick={() => setIsAdding(!isAdding)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Input Nilai
            </button>
           )}
          <button 
            onClick={handleExportCSV}
            className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 flex items-center gap-2"
          >
            <FileText className="w-4 h-4" /> Export Excel
          </button>
          <button 
            onClick={handleExportPDF}
            className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 flex items-center gap-2"
          >
            <Download className="w-4 h-4" /> Download PDF
          </button>
        </div>
      </div>

      {/* Input Form for Teachers/Admin */}
      {isAdding && (
        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-blue-600 animate-slide-in">
           <h3 className="font-bold mb-4">Input Nilai Siswa</h3>
           <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
              <div className="lg:col-span-2">
                <label className="text-xs font-semibold text-slate-500">Nama Mapel</label>
                <input 
                  type="text" 
                  required 
                  className="w-full mt-1 border p-2 rounded-lg"
                  value={newGrade.subject}
                  onChange={e => setNewGrade({...newGrade, subject: e.target.value})}
                  placeholder="Contoh: Matematika"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">Tugas (30%)</label>
                <input 
                  type="number" max="100" min="0" required 
                  className="w-full mt-1 border p-2 rounded-lg"
                  value={newGrade.assignment}
                  onChange={e => setNewGrade({...newGrade, assignment: parseInt(e.target.value)})}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">UTS (30%)</label>
                <input 
                  type="number" max="100" min="0" required 
                  className="w-full mt-1 border p-2 rounded-lg"
                  value={newGrade.midExam}
                  onChange={e => setNewGrade({...newGrade, midExam: parseInt(e.target.value)})}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">UAS (40%)</label>
                <input 
                  type="number" max="100" min="0" required 
                  className="w-full mt-1 border p-2 rounded-lg"
                  value={newGrade.finalExam}
                  onChange={e => setNewGrade({...newGrade, finalExam: parseInt(e.target.value)})}
                />
              </div>
              <div className="lg:col-span-5 flex justify-end gap-2 mt-2">
                 <button type="button" onClick={() => setIsAdding(false)} className="px-4 py-2 text-slate-500 hover:text-slate-800">Batal</button>
                 <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
                   <Save className="w-4 h-4" /> Simpan
                 </button>
              </div>
           </form>
        </div>
      )}

      {/* Grades Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-800 text-white text-sm uppercase">
              <tr>
                <th className="px-6 py-4 font-semibold tracking-wider">Mata Pelajaran</th>
                <th className="px-6 py-4 text-center w-24">Tugas</th>
                <th className="px-6 py-4 text-center w-24">UTS</th>
                <th className="px-6 py-4 text-center w-24">UAS</th>
                <th className="px-6 py-4 text-center w-32 bg-slate-700">Nilai Akhir</th>
                <th className="px-6 py-4 text-center w-20 bg-slate-700">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {grades.map((grade) => (
                <tr key={grade.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium">{grade.subject}</td>
                  <td className="px-6 py-4 text-center">{grade.assignment}</td>
                  <td className="px-6 py-4 text-center">{grade.midExam}</td>
                  <td className="px-6 py-4 text-center">{grade.finalExam}</td>
                  <td className="px-6 py-4 text-center font-bold bg-slate-50 text-blue-700">{grade.finalScore}</td>
                  <td className="px-6 py-4 text-center bg-slate-50">
                    <span className={`inline-block w-8 h-8 leading-8 rounded-full text-xs font-bold ${
                      grade.letter === 'A' ? 'bg-green-100 text-green-700' :
                      grade.letter === 'B' ? 'bg-blue-100 text-blue-700' :
                      grade.letter === 'C' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {grade.letter}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
