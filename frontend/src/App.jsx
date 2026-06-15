import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline, Box, Toolbar } from '@mui/material';
import theme from './theme';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Import Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import RecruiterDashboard from './pages/RecruiterDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Profile from './pages/Profile';
import JobListings from './pages/JobListings';
import JobDetails from './pages/JobDetails';
import Applications from './pages/Applications';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';
import PostJob from './pages/PostJob';
import ManageJobs from './pages/ManageJobs';
import AdminUsers from './pages/AdminUsers';
import AdminJobs from './pages/AdminJobs';

// Layout Components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

const AppContent = () => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {user && <Navbar onToggleSidebar={toggleSidebar} />}
      {user && <Sidebar open={sidebarOpen} />}
      
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: user ? { sm: `calc(100% - 240px)` } : '100%',
          ml: user && !sidebarOpen ? '-240px' : 0,
          transition: (theme) => theme.transitions.create('margin', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
        }}
      >
        {user && <Toolbar />} {/* Spacer for top Navbar */}
        <Routes>
          {/* Public routes */}
          <Route path="/" element={user ? (
            user.role === 'candidate' ? <Navigate to="/dashboard" /> :
            user.role === 'recruiter' ? <Navigate to="/recruiter-dashboard" /> :
            <Navigate to="/admin-dashboard" />
          ) : <Landing />} />
          
          <Route path="/login" element={user ? (
            user.role === 'candidate' ? <Navigate to="/dashboard" /> :
            user.role === 'recruiter' ? <Navigate to="/recruiter-dashboard" /> :
            <Navigate to="/admin-dashboard" />
          ) : <Login />} />
          
          <Route path="/register" element={user ? (
            user.role === 'candidate' ? <Navigate to="/dashboard" /> :
            user.role === 'recruiter' ? <Navigate to="/recruiter-dashboard" /> :
            <Navigate to="/admin-dashboard" />
          ) : <Register />} />

          {/* Candidate routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute allowedRoles={['candidate']}>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/applications" element={
            <ProtectedRoute allowedRoles={['candidate']}>
              <Applications />
            </ProtectedRoute>
          } />

          {/* Recruiter routes */}
          <Route path="/recruiter-dashboard" element={
            <ProtectedRoute allowedRoles={['recruiter']}>
              <RecruiterDashboard />
            </ProtectedRoute>
          } />
          <Route path="/post-job" element={
            <ProtectedRoute allowedRoles={['recruiter']}>
              <PostJob />
            </ProtectedRoute>
          } />
          <Route path="/manage-jobs" element={
            <ProtectedRoute allowedRoles={['recruiter']}>
              <ManageJobs />
            </ProtectedRoute>
          } />

          {/* Admin routes */}
          <Route path="/admin-dashboard" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin-users" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminUsers />
            </ProtectedRoute>
          } />
          <Route path="/admin-jobs" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminJobs />
            </ProtectedRoute>
          } />

          {/* Shared protected routes */}
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          <Route path="/jobs" element={
            <ProtectedRoute>
              <JobListings />
            </ProtectedRoute>
          } />
          <Route path="/jobs/:id" element={
            <ProtectedRoute>
              <JobDetails />
            </ProtectedRoute>
          } />
          <Route path="/notifications" element={
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          } />
          <Route path="/settings" element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          } />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Box>
    </Box>
  );
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <AppContent />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
