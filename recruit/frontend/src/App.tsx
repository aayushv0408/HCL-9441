import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { FloatingNavDock } from './components/FloatingNavDock';
import { Navbar } from './components/Navbar';
import { RippleWaveCursor } from './components/ui21/RippleWaveCursor';
import { WaveMeshLoomCanvas } from './components/ui21/WaveMeshLoomCanvas';
import { AuthProvider } from './context/AuthContext';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { JobBoardPage } from './pages/candidate/JobBoardPage';
import { JobDetailApplyPage } from './pages/candidate/JobDetailApplyPage';
import { MyApplicationsPage } from './pages/candidate/MyApplicationsPage';
import { CandidateReviewPage } from './pages/hr/CandidateReviewPage';
import { CreateEditJobPage } from './pages/hr/CreateEditJobPage';
import { HrDashboardPage } from './pages/hr/HrDashboardPage';
import { JobApplicantsPage } from './pages/hr/JobApplicantsPage';
import { ProtectedRoute } from './routes/ProtectedRoute';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="relative min-h-screen bg-[#06070B] text-zinc-100">
          <WaveMeshLoomCanvas />
          <RippleWaveCursor />
          <Navbar />
          <main className="relative z-10 pb-28">
            <Routes>
              {/* Public & Shared */}
              <Route path="/" element={<JobBoardPage />} />
              <Route path="/jobs/:jobId" element={<JobDetailApplyPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Candidate Routes */}
              <Route element={<ProtectedRoute allowedRoles={['CANDIDATE']} />}>
                <Route path="/candidate/applications" element={<MyApplicationsPage />} />
              </Route>

              {/* HR Routes */}
              <Route element={<ProtectedRoute allowedRoles={['HR']} />}>
                <Route path="/hr/dashboard" element={<HrDashboardPage />} />
                <Route path="/hr/jobs/new" element={<CreateEditJobPage />} />
                <Route path="/hr/jobs/:jobId/edit" element={<CreateEditJobPage />} />
                <Route path="/hr/jobs/:jobId/applicants" element={<JobApplicantsPage />} />
                <Route path="/hr/results/:resultId" element={<CandidateReviewPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <FloatingNavDock />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
