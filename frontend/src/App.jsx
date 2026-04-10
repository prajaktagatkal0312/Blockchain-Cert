import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import ProtectedRoute from './components/common/ProtectedRoute';

// Lazy load feature modules for performance
const Landing = React.lazy(() => import('./pages/Landing'));
const Verify = React.lazy(() => import('./pages/Verify'));
const Login = React.lazy(() => import('./pages/Auth/Login'));
const Register = React.lazy(() => import('./pages/Auth/Register'));
const AdminDashboard = React.lazy(() => import('./pages/Admin/AdminDashboard'));
const StudentDashboard = React.lazy(() => import('./pages/Student/StudentDashboard'));

// Centered lightweight loader
const PageLoader = () => (
  <div className="pt-24 min-h-screen bg-slate-50 flex flex-col items-center justify-center text-lg text-slate-500 font-medium">
    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mb-4"></div>
    Loading Interface...
  </div>
);

function App() {
  return (
    <Router>
      <div className="flex flex-col min-h-[100dvh]">
        <Navbar />
        <main className="flex-grow">
          <React.Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Landing />} />
              <Route path="/verify" element={<Verify />} />
              <Route path="/verify/:certId" element={<Verify />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected Administration Routes (Standardized to 'college') */}
              <Route element={<ProtectedRoute requiredRole="college" />}>
                <Route path="/admin/*" element={<AdminDashboard />} />
              </Route>

              {/* Protected Student Routes */}
              <Route element={<ProtectedRoute requiredRole="student" />}>
                <Route path="/student/*" element={<StudentDashboard />} />
              </Route>
            </Routes>
          </React.Suspense>
        </main>
      </div>
    </Router>
  );
}

export default App;
