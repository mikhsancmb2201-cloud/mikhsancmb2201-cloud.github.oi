
import React, { useState, useEffect } from 'react';
import { User, UserRole, Grade, ScheduleItem, AttendanceSession, Attendance, SPPPayment, LabLoan, LetterRequest } from './types';
import { MOCK_USERS, MOCK_SCHEDULE, MOCK_ANNOUNCEMENTS, MOCK_GRADES, MOCK_ATTENDANCE, INITIAL_STUDENTS, MOCK_SPP, MOCK_LAB_LOANS, MOCK_LETTERS } from './constants';
import { Sidebar } from './components/Sidebar';
import { Login } from './views/Login';
import { Dashboard } from './views/Dashboard';
import { Schedule } from './views/Schedule';
import { AttendanceView } from './views/Attendance';
import { GradesView } from './views/Grades';
import { StudentsView } from './views/Students'; 
import { AdministrationView } from './views/Administration';
import { Menu } from 'lucide-react';

const App: React.FC = () => {
  // Global State
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Data State (Simulated Database)
  const [attendanceData, setAttendanceData] = useState<Attendance[]>(MOCK_ATTENDANCE as any); 
  const [attendanceSessions, setAttendanceSessions] = useState<AttendanceSession[]>([]); 
  const [gradesData, setGradesData] = useState(MOCK_GRADES);
  const [scheduleData, setScheduleData] = useState(MOCK_SCHEDULE);
  const [studentsData, setStudentsData] = useState<User[]>(INITIAL_STUDENTS);
  
  // Administration Data State
  const [sppData, setSppData] = useState<SPPPayment[]>(MOCK_SPP);
  const [labData, setLabData] = useState<LabLoan[]>(MOCK_LAB_LOANS);
  const [letterData, setLetterData] = useState<LetterRequest[]>(MOCK_LETTERS);
  
  // Initial Load
  useEffect(() => {
    // Add some mock sessions for demo if none exist
    if (attendanceSessions.length === 0) {
       const today = new Date().toISOString().split('T')[0];
       setAttendanceSessions([
         {
           id: 's1',
           teacherId: 'guru1',
           teacherName: 'Budi',
           subject: 'Administrasi Infrastruktur Jaringan',
           date: today,
           startTime: '07:00',
           endTime: '23:59', // All day for demo
           isActive: true,
           className: 'XII TKJ 1'
         }
       ]);
    }
  }, []);

  const handleLogin = (role: UserRole, username: string) => {
    // Cari user spesifik yang login berdasarkan ID/Username/NISN/NIP
    const foundUser = MOCK_USERS.find(u => 
      u.role === role && (
        u.username === username || 
        u.nisn === username || 
        u.nip === username
      )
    );

    if (foundUser) {
      setUser(foundUser);
      setCurrentView('dashboard');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView('dashboard');
  };

  // Modified to include Session ID and Subject
  const handleAddAttendance = (status: string, matkul: string, sessionId: string) => {
    if (!user) return;
    const now = new Date();
    const newRecord: Attendance = {
      id: Date.now(),
      date: now.toISOString().split('T')[0],
      time: now.toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit'}),
      studentId: user.id,
      studentName: user.name,
      status: status as any,
      className: user.class || 'XII TKJ 1',
      subject: matkul,
      sessionId: sessionId
    };
    setAttendanceData([newRecord, ...attendanceData]);
  };

  // New Function: Allow teachers to edit attendance status
  const handleEditAttendance = (id: number, newStatus: string) => {
    setAttendanceData(prev => prev.map(record => 
      record.id === id ? { ...record, status: newStatus as any } : record
    ));
  };

  const handleCreateSession = (session: AttendanceSession) => {
    setAttendanceSessions([session, ...attendanceSessions]);
  };

  const handleDeleteSession = (sessionId: string) => {
    if(window.confirm("Hapus sesi absensi ini?")) {
      setAttendanceSessions(attendanceSessions.filter(s => s.id !== sessionId));
    }
  }

  const handleAddGrade = (newGrade: Omit<Grade, 'id'>) => {
    const entry = {
      id: Date.now(),
      ...newGrade
    };
    setGradesData([...gradesData, entry]);
  }

  const handleAddStudent = (newStudent: Omit<User, 'id'>) => {
    const studentWithId = {
      ...newStudent,
      id: `u${Date.now()}`
    };
    setStudentsData([...studentsData, studentWithId]);
  }

  const handleUpdateSchedule = (newSchedule: ScheduleItem[]) => {
    setScheduleData(newSchedule);
  };

  // Administration Handlers
  const handleAddSPP = (payment: Omit<SPPPayment, 'id'>) => {
    const newPayment = { ...payment, id: `spp${Date.now()}` };
    setSppData([newPayment, ...sppData]);
  };

  const handleUpdateSPPStatus = (id: string, newStatus: string) => {
    setSppData(prev => prev.map(item => 
      item.id === id ? { ...item, status: newStatus as 'Lunas' | 'Pending' } : item
    ));
  };

  const handleAddLabLoan = (loan: Omit<LabLoan, 'id'>) => {
    const newLoan = { ...loan, id: `l${Date.now()}` };
    setLabData([newLoan, ...labData]);
  };

  // Improved Handler for Lab Status Updates (Dropdown)
  const handleUpdateLabStatus = (id: string, newStatus: string) => {
    setLabData(prevData => prevData.map(l => {
      if (l.id === id) {
        // Logic: If status becomes 'Dikembalikan', set return date. If changing away from it, clear it.
        const returnDate = newStatus === 'Dikembalikan' ? new Date().toISOString().split('T')[0] : undefined;
        return { ...l, status: newStatus as any, returnDate };
      }
      return l;
    }));
  };

  const handleAddLetter = (letter: Omit<LetterRequest, 'id'>) => {
    const newLetter = { ...letter, id: `let${Date.now()}` };
    setLetterData([newLetter, ...letterData]);
  };

  const handleUpdateLetterStatus = (id: string, newStatus: string) => {
    setLetterData(prev => prev.map(item => 
      item.id === id ? { ...item, status: newStatus as 'Selesai' | 'Ditolak' | 'Diproses' } : item
    ));
  };

  // Helpers
  const teachers = MOCK_USERS.filter(u => u.role === UserRole.TEACHER);

  // View Routing
  const renderView = () => {
    if (!user) return <Login onLogin={handleLogin} />;

    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard 
            user={user}
            students={studentsData} 
            announcements={MOCK_ANNOUNCEMENTS} 
            allGrades={gradesData}
            allAttendance={attendanceData}
          />
        );
      case 'jadwal':
        return (
          <Schedule 
            schedule={scheduleData} 
            user={user}
            onUpdateSchedule={handleUpdateSchedule}
          />
        );
      case 'absensi':
        return (
          <AttendanceView 
            user={user} 
            students={studentsData} 
            history={user.role === UserRole.STUDENT ? attendanceData.filter(a => a.studentId === user.id) : attendanceData}
            sessions={attendanceSessions}
            onSubmit={handleAddAttendance} 
            onEditStatus={handleEditAttendance} // Passed Handler
            onCreateSession={handleCreateSession}
            onDeleteSession={handleDeleteSession}
          />
        );
      case 'nilai':
        return (
          <GradesView 
            user={user} 
            grades={user.role === UserRole.STUDENT ? gradesData.filter(g => g.studentId === user.id) : gradesData}
            onAddGrade={handleAddGrade}
          />
        );
      case 'data-siswa':
        return (
          <StudentsView 
            students={studentsData}
            onAddStudent={handleAddStudent}
            userRole={user.role}
          />
        );
      case 'administrasi':
        return (
          <AdministrationView 
            user={user}
            students={studentsData}
            teachers={teachers} 
            sppData={sppData}
            labData={labData}
            letterData={letterData}
            onAddSPP={handleAddSPP}
            onUpdateSPPStatus={handleUpdateSPPStatus}
            onAddLabLoan={handleAddLabLoan}
            onUpdateLabStatus={handleUpdateLabStatus} // Updated Prop Name
            onAddLetter={handleAddLetter}
            onUpdateLetterStatus={handleUpdateLetterStatus}
          />
        );
      default:
        return <div className="p-10 text-center text-slate-500">Halaman ini sedang dalam pengembangan.</div>;
    }
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex min-h-screen bg-[#f1f5f9]">
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <Sidebar 
        user={user} 
        currentView={currentView} 
        onChangeView={(view) => {
          setCurrentView(view);
          setIsMobileMenuOpen(false);
        }}
        onLogout={handleLogout}
        isOpen={isMobileMenuOpen}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Mobile Header */}
        <header className="bg-white border-b border-slate-200 p-4 md:hidden flex items-center justify-between z-30">
          <div className="flex items-center gap-2">
             <div className="bg-yellow-500 p-1.5 rounded-md">
                <Menu className="w-5 h-5 text-white" onClick={() => setIsMobileMenuOpen(true)} />
             </div>
             <span className="font-bold text-slate-800">SMKN 1 CEMPAGA</span>
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden">
            <img src={user.avatar} alt="User" />
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto">
            {renderView()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
